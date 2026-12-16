import os
import uuid
from decimal import Decimal

import cloudinary
import cloudinary.uploader
import requests
from django.conf import settings
from django.db import transaction

from .models import CartItem, Order, Payment, Product

FLW_BASE_URL = 'https://api.flutterwave.com/v3'
ALLOWED_IMAGE_TYPES = {'image/jpeg', 'image/png', 'image/webp', 'image/gif'}
ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}
MAX_IMAGE_BYTES = 5 * 1024 * 1024


def is_cloudinary_configured() -> bool:
    name = settings.CLOUDINARY_CLOUD_NAME or ''
    key = settings.CLOUDINARY_API_KEY or ''
    secret = settings.CLOUDINARY_API_SECRET or ''
    return (
        bool(name and key and secret)
        and not name.startswith('your-')
        and not key.startswith('your-')
        and not secret.startswith('your-')
    )


def upload_image_to_cloudinary(uploaded_file) -> dict:
    if not is_cloudinary_configured():
        raise ValueError(
            'Cloudinary credentials are not configured yet. Update CLOUDINARY_* in .env.'
        )

    if uploaded_file is None:
        raise ValueError('No image file was provided.')

    content_type = (getattr(uploaded_file, 'content_type', '') or '').lower()
    ext = os.path.splitext(uploaded_file.name or '')[1].lower()
    if content_type not in ALLOWED_IMAGE_TYPES or ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValueError('Invalid file type. Allowed formats: JPEG, PNG, WEBP, GIF.')

    if uploaded_file.size > MAX_IMAGE_BYTES:
        raise ValueError('Image file size must be 5MB or less.')

    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )

    result = cloudinary.uploader.upload(
        uploaded_file,
        folder='torilo_store/products',
        resource_type='image',
    )
    return {
        'image_url': result['secure_url'],
        'public_id': result.get('public_id', ''),
    }


def calculate_delivery_fee(state: str) -> Decimal:
    normalized = (state or '').strip().lower()
    if normalized == 'lagos':
        return Decimal('3500.00')
    if normalized in ('abuja', 'fct', 'fct abuja'):
        return Decimal('4500.00')
    return Decimal('5500.00')


def generate_order_reference() -> str:
    return f'ORD-{uuid.uuid4().hex[:10].upper()}'


def generate_tx_reference(order_reference: str) -> str:
    return f'FLW-{order_reference}-{uuid.uuid4().hex[:6].upper()}'


def is_flutterwave_configured() -> bool:
    key = settings.FLW_SECRET_KEY or ''
    return bool(key) and 'xxxx' not in key


def initialize_flutterwave_payment(order: Order, payment: Payment) -> str:
    if not is_flutterwave_configured():
        raise ValueError(
            'Flutterwave secret key is not configured yet. Update FLW_SECRET_KEY in .env.'
        )

    client_url = settings.CORS_ALLOWED_ORIGINS[0] if settings.CORS_ALLOWED_ORIGINS else 'http://localhost:5173'
    payload = {
        'tx_ref': payment.transaction_reference,
        'amount': f'{order.total_amount:.2f}',
        'currency': order.currency,
        'redirect_url': f'{client_url.rstrip("/")}/payment/callback',
        'customer': {
            'email': order.email,
            'phonenumber': order.phone_number,
            'name': order.full_name,
        },
        'meta': {
            'order_id': order.id,
            'order_reference': order.order_reference,
        },
        'customizations': {
            'title': 'Electronics & Gadgets Store',
            'description': f'Payment for order {order.order_reference}',
        },
    }

    response = requests.post(
        f'{FLW_BASE_URL}/payments',
        json=payload,
        headers={
            'Authorization': f'Bearer {settings.FLW_SECRET_KEY}',
            'Content-Type': 'application/json',
        },
        timeout=20,
    )
    data = response.json()
    if response.status_code >= 400 or data.get('status') != 'success':
        raise ValueError(data.get('message') or 'Failed to initialize Flutterwave payment.')

    link = (data.get('data') or {}).get('link')
    if not link:
        raise ValueError('Flutterwave did not return a payment link.')
    return link


def verify_flutterwave_transaction(transaction_id: str) -> dict:
    if not is_flutterwave_configured():
        raise ValueError('Flutterwave secret key is not configured.')

    response = requests.get(
        f'{FLW_BASE_URL}/transactions/{transaction_id}/verify',
        headers={'Authorization': f'Bearer {settings.FLW_SECRET_KEY}'},
        timeout=20,
    )
    data = response.json()
    if response.status_code >= 400 or data.get('status') != 'success':
        raise ValueError(data.get('message') or 'Unable to verify transaction with Flutterwave.')
    return data.get('data') or {}


def finalize_verified_payment(payment: Payment, flw_tx_id: str, flw_data: dict):
    """
    Atomically confirms payment, prevents duplicate processing, decrements stock,
    and clears the customer's cart.
    """
    with transaction.atomic():
        locked_order = Order.objects.select_for_update().get(pk=payment.order_id)
        locked_payment = Payment.objects.select_for_update().get(pk=payment.pk)

        if locked_order.payment_status == Order.PaymentStatus.SUCCESSFUL:
            return locked_order, True

        order_items = list(locked_order.items.select_related('product'))
        product_ids = [item.product_id for item in order_items]
        locked_products = {
            p.id: p for p in Product.objects.select_for_update().filter(id__in=product_ids)
        }

        for item in order_items:
            product = locked_products[item.product_id]
            if product.stock < item.quantity:
                raise ValueError(
                    f'Insufficient stock for {product.name} during payment confirmation.'
                )

        for item in order_items:
            product = locked_products[item.product_id]
            product.stock -= item.quantity
            product.save(update_fields=['stock', 'updated_at'])

        locked_payment.payment_status = Order.PaymentStatus.SUCCESSFUL
        locked_payment.flutterwave_transaction_id = str(flw_tx_id)
        locked_payment.raw_response = flw_data
        locked_payment.save()

        locked_order.payment_status = Order.PaymentStatus.SUCCESSFUL
        if locked_order.order_status == Order.OrderStatus.PENDING:
            locked_order.order_status = Order.OrderStatus.PROCESSING
        locked_order.save()

        CartItem.objects.filter(user=locked_order.user).delete()
        return locked_order, False
