import hmac
from decimal import Decimal

from django.conf import settings
from django.db import connection, transaction
from django.db.models import Count, ProtectedError, Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import CartItem, Category, Order, OrderItem, Payment, Product, User
from .permissions import IsAdminRole
from .serializers import (
    AdminCategoryWriteSerializer,
    AdminCustomerSerializer,
    AdminOrderSerializer,
    AdminOrderStatusSerializer,
    AdminProductWriteSerializer,
    CartAddItemSerializer,
    CartItemSerializer,
    CartMergeSerializer,
    CartUpdateItemSerializer,
    CategorySerializer,
    LoginSerializer,
    OrderCreateSerializer,
    OrderSerializer,
    PaymentInitializeSerializer,
    ProductSerializer,
    RegisterSerializer,
    UserSerializer,
)
from .services import (
    calculate_delivery_fee,
    finalize_verified_payment,
    generate_order_reference,
    generate_tx_reference,
    initialize_flutterwave_payment,
    upload_image_to_cloudinary,
    verify_flutterwave_transaction,
)


def _check_admin_request(request):
    if not request.user or not request.user.is_authenticated:
        return Response(
            {'detail': 'Authentication credentials were not provided.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    if request.user.role != User.Role.ADMIN:
        return Response(
            {'detail': 'You do not have permission to perform this action.'},
            status=status.HTTP_403_FORBIDDEN,
        )
    return None


def _issue_auth_payload(user):
    refresh = RefreshToken.for_user(user)
    return {
        'user': UserSerializer(user).data,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


def _serialize_cart(user):
    items = (
        CartItem.objects.select_related('product', 'product__category')
        .filter(user=user, product__is_active=True)
        .order_by('-created_at')
    )
    subtotal = Decimal('0.00')
    item_count = 0
    for item in items:
        subtotal += item.product.price * item.quantity
        item_count += item.quantity

    return {
        'items': CartItemSerializer(items, many=True).data,
        'item_count': item_count,
        'subtotal': f'{subtotal:.2f}',
        'currency': settings.STORE_CURRENCY,
    }


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(_request):
    if not settings.NEON_CONFIGURED:
        return Response(
            {
                'ok': True,
                'server': 'up',
                'backend': 'django',
                'database': 'unconfigured',
                'currency': settings.STORE_CURRENCY,
                'message': 'Set your Neon DATABASE_URL in .env to connect PostgreSQL.',
            }
        )

    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
        return Response(
            {
                'ok': True,
                'server': 'up',
                'backend': 'django',
                'database': 'connected',
                'currency': settings.STORE_CURRENCY,
                'message': 'Django API and Neon PostgreSQL connection are healthy.',
            }
        )
    except Exception as exc:
        return Response(
            {
                'ok': False,
                'server': 'up',
                'backend': 'django',
                'database': 'error',
                'currency': settings.STORE_CURRENCY,
                'message': str(exc) or 'Failed to connect to Neon PostgreSQL.',
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response(_issue_auth_payload(user), status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data['user']
    return Response(_issue_auth_payload(user), status=status.HTTP_200_OK)


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def me_view(request):
    if request.method == 'PATCH':
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({'user': serializer.data}, status=status.HTTP_200_OK)

    return Response({'user': UserSerializer(request.user).data}, status=status.HTTP_200_OK)


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def category_list_view(request):
    if request.method == 'POST':
        denied = _check_admin_request(request)
        if denied:
            return denied
        serializer = AdminCategoryWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        category = serializer.save()
        return Response({'category': CategorySerializer(category).data}, status=status.HTTP_201_CREATED)

    categories = Category.objects.annotate(
        product_count=Count('products', filter=Q(products__is_active=True))
    ).order_by('name')
    return Response({'categories': CategorySerializer(categories, many=True).data})


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAdminRole])
def category_detail_admin_view(request, category_id):
    category = get_object_or_404(Category, id=category_id)
    if request.method == 'DELETE':
        try:
            category.delete()
        except ProtectedError:
            return Response(
                {
                    'detail': (
                        'Cannot delete a category that still contains products. '
                        'Reassign or delete those products first.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response({'deleted': True})

    serializer = AdminCategoryWriteSerializer(category, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    category = serializer.save()
    return Response({'category': CategorySerializer(category).data})


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def product_list_view(request):
    if request.method == 'POST':
        denied = _check_admin_request(request)
        if denied:
            return denied
        serializer = AdminProductWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        return Response({'product': ProductSerializer(product).data}, status=status.HTTP_201_CREATED)

    queryset = Product.objects.select_related('category').filter(is_active=True)

    search = request.query_params.get('q', '').strip()
    if search:
        for token in search.split():
            queryset = queryset.filter(
                Q(name__icontains=token)
                | Q(brand__icontains=token)
                | Q(sku__icontains=token)
                | Q(category__name__icontains=token)
            )

    category_slug = request.query_params.get('category', '').strip()
    if category_slug:
        queryset = queryset.filter(category__slug=category_slug)

    featured = request.query_params.get('featured', '').strip().lower()
    if featured in ('1', 'true', 'yes'):
        queryset = queryset.filter(is_featured=True)

    min_price = request.query_params.get('min_price', '').strip()
    if min_price:
        try:
            queryset = queryset.filter(price__gte=float(min_price))
        except ValueError:
            pass

    max_price = request.query_params.get('max_price', '').strip()
    if max_price:
        try:
            queryset = queryset.filter(price__lte=float(max_price))
        except ValueError:
            pass

    sort_key = request.query_params.get('sort', 'newest').strip()
    sort_mapping = {
        'price_asc': 'price',
        'price_desc': '-price',
        'name_asc': 'name',
        'newest': '-created_at',
    }
    queryset = queryset.order_by(sort_mapping.get(sort_key, '-created_at'))

    return Response({'products': ProductSerializer(queryset, many=True).data})


@api_view(['GET'])
@permission_classes([AllowAny])
def product_detail_view(_request, slug):
    product = get_object_or_404(
        Product.objects.select_related('category'),
        slug=slug,
        is_active=True,
    )
    return Response({'product': ProductSerializer(product).data})


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([AllowAny])
def product_id_detail_view(request, product_id):
    product = get_object_or_404(Product.objects.select_related('category'), id=product_id)

    if request.method == 'GET':
        if not product.is_active:
            denied = _check_admin_request(request)
            if denied:
                return denied
        return Response({'product': ProductSerializer(product).data})

    denied = _check_admin_request(request)
    if denied:
        return denied

    if request.method == 'DELETE':
        try:
            product.delete()
            return Response({'deleted': True, 'archived': False})
        except ProtectedError:
            product.is_active = False
            product.save(update_fields=['is_active', 'updated_at'])
            return Response(
                {
                    'deleted': True,
                    'archived': True,
                    'detail': 'Product has existing orders so it was archived instead of permanently removed.',
                }
            )

    serializer = AdminProductWriteSerializer(product, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    product = serializer.save()
    return Response({'product': ProductSerializer(product).data})


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def cart_view(request):
    if request.method == 'DELETE':
        CartItem.objects.filter(user=request.user).delete()
    return Response(_serialize_cart(request.user))


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cart_add_item_view(request):
    serializer = CartAddItemSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    product = get_object_or_404(
        Product,
        id=serializer.validated_data['product_id'],
        is_active=True,
    )
    add_qty = serializer.validated_data['quantity']

    if product.stock <= 0:
        return Response(
            {'detail': f'{product.name} is currently out of stock.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    cart_item, created = CartItem.objects.get_or_create(
        user=request.user,
        product=product,
        defaults={'quantity': min(add_qty, product.stock)},
    )
    if not created:
        new_qty = cart_item.quantity + add_qty
        if new_qty > product.stock:
            return Response(
                {'detail': f'Only {product.stock} unit(s) of {product.name} available in stock.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        cart_item.quantity = new_qty
        cart_item.save()
    elif add_qty > product.stock:
        cart_item.quantity = product.stock
        cart_item.save()

    return Response(_serialize_cart(request.user), status=status.HTTP_200_OK)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def cart_item_detail_view(request, item_id):
    cart_item = get_object_or_404(
        CartItem.objects.select_related('product'),
        id=item_id,
        user=request.user,
    )

    if request.method == 'DELETE':
        cart_item.delete()
        return Response(_serialize_cart(request.user))

    serializer = CartUpdateItemSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    quantity = serializer.validated_data['quantity']

    if quantity <= 0:
        cart_item.delete()
        return Response(_serialize_cart(request.user))

    if quantity > cart_item.product.stock:
        return Response(
            {
                'detail': (
                    f'Only {cart_item.product.stock} unit(s) of '
                    f'{cart_item.product.name} available in stock.'
                )
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    cart_item.quantity = quantity
    cart_item.save()
    return Response(_serialize_cart(request.user))


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cart_merge_view(request):
    serializer = CartMergeSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    for entry in serializer.validated_data['items']:
        product = Product.objects.filter(id=entry['product_id'], is_active=True).first()
        if not product or product.stock <= 0:
            continue

        cart_item, created = CartItem.objects.get_or_create(
            user=request.user,
            product=product,
            defaults={'quantity': min(entry['quantity'], product.stock)},
        )
        if not created:
            cart_item.quantity = min(cart_item.quantity + entry['quantity'], product.stock)
            cart_item.save()

    return Response(_serialize_cart(request.user))


@api_view(['GET'])
@permission_classes([AllowAny])
def delivery_fee_quote_view(request):
    state = request.query_params.get('state', '')
    fee = calculate_delivery_fee(state)
    return Response({'state': state, 'delivery_fee': f'{fee:.2f}', 'currency': settings.STORE_CURRENCY})


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def orders_list_create_view(request):
    if request.method == 'GET':
        orders = (
            Order.objects.filter(user=request.user)
            .prefetch_related('items__product', 'payments')
            .order_by('-created_at')
        )
        return Response({'orders': OrderSerializer(orders, many=True).data})

    serializer = OrderCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    cart_items = list(
        CartItem.objects.select_related('product')
        .filter(user=request.user, product__is_active=True)
        .order_by('id')
    )
    if not cart_items:
        return Response(
            {'detail': 'Your shopping cart is empty.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    subtotal = Decimal('0.00')
    for cart_item in cart_items:
        product = cart_item.product
        if product.stock < cart_item.quantity:
            return Response(
                {
                    'detail': (
                        f'Only {product.stock} unit(s) of {product.name} available in stock.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        subtotal += product.price * cart_item.quantity

    delivery_fee = calculate_delivery_fee(data['state'])
    total_amount = subtotal + delivery_fee

    with transaction.atomic():
        order = Order.objects.create(
            user=request.user,
            order_reference=generate_order_reference(),
            full_name=data['full_name'].strip(),
            email=data['email'].strip().lower(),
            phone_number=data['phone_number'].strip(),
            delivery_address=data['delivery_address'].strip(),
            city=data['city'].strip(),
            state=data['state'].strip(),
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            total_amount=total_amount,
            currency=settings.STORE_CURRENCY,
            payment_status=Order.PaymentStatus.PENDING,
            order_status=Order.OrderStatus.PENDING,
        )

        OrderItem.objects.bulk_create(
            [
                OrderItem(
                    order=order,
                    product=item.product,
                    product_name=item.product.name,
                    product_image_url=item.product.image_url,
                    unit_price=item.product.price,
                    quantity=item.quantity,
                    subtotal=item.product.price * item.quantity,
                )
                for item in cart_items
            ]
        )

    created_order = (
        Order.objects.filter(pk=order.pk)
        .prefetch_related('items__product', 'payments')
        .first()
    )
    return Response({'order': OrderSerializer(created_order).data}, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail_view(request, order_id):
    order = get_object_or_404(
        Order.objects.prefetch_related('items__product', 'payments'),
        id=order_id,
        user=request.user,
    )
    return Response({'order': OrderSerializer(order).data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def payment_initialize_view(request):
    serializer = PaymentInitializeSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    order = get_object_or_404(
        Order,
        id=serializer.validated_data['order_id'],
        user=request.user,
    )

    if order.payment_status == Order.PaymentStatus.SUCCESSFUL:
        return Response(
            {'detail': 'This order has already been paid.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if order.order_status == Order.OrderStatus.CANCELLED:
        return Response(
            {'detail': 'Cancelled orders cannot be paid.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    for item in order.items.select_related('product'):
        if item.product.stock < item.quantity:
            return Response(
                {
                    'detail': (
                        f'Only {item.product.stock} unit(s) of '
                        f'{item.product_name} remain in stock.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

    payment = Payment.objects.create(
        order=order,
        transaction_reference=generate_tx_reference(order.order_reference),
        amount=order.total_amount,
        currency=order.currency,
        payment_status=Order.PaymentStatus.PENDING,
    )

    try:
        payment_link = initialize_flutterwave_payment(order, payment)
    except ValueError as exc:
        payment.payment_status = Order.PaymentStatus.FAILED
        payment.raw_response = {'error': str(exc)}
        payment.save(update_fields=['payment_status', 'raw_response', 'updated_at'])
        return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(
        {
            'payment_link': payment_link,
            'transaction_reference': payment.transaction_reference,
            'order_id': order.id,
            'order_reference': order.order_reference,
        },
        status=status.HTTP_200_OK,
    )


def _verify_and_finalize_payment(payment: Payment, transaction_id: str, callback_status: str):
    if payment.payment_status == Order.PaymentStatus.SUCCESSFUL:
        order = (
            Order.objects.filter(pk=payment.order_id)
            .prefetch_related('items__product', 'payments')
            .first()
        )
        return {'verified': True, 'already_verified': True, 'order': order}, status.HTTP_200_OK

    if callback_status == 'cancelled' and not transaction_id:
        payment.payment_status = Order.PaymentStatus.FAILED
        payment.raw_response = {'status': 'cancelled'}
        payment.save(update_fields=['payment_status', 'raw_response', 'updated_at'])
        order = payment.order
        if order.payment_status == Order.PaymentStatus.PENDING:
            order.payment_status = Order.PaymentStatus.FAILED
            order.save(update_fields=['payment_status', 'updated_at'])
        return {
            'verified': False,
            'status': 'cancelled',
            'order': order,
            'detail': 'Payment was cancelled.',
        }, status.HTTP_400_BAD_REQUEST

    if not transaction_id:
        return {
            'verified': False,
            'detail': 'Missing Flutterwave transaction_id.',
        }, status.HTTP_400_BAD_REQUEST

    try:
        flw_data = verify_flutterwave_transaction(transaction_id)
    except ValueError as exc:
        return {'verified': False, 'detail': str(exc)}, status.HTTP_400_BAD_REQUEST

    flw_status = str(flw_data.get('status', '')).lower()
    flw_tx_ref = flw_data.get('tx_ref')
    flw_currency = flw_data.get('currency')
    flw_amount = Decimal(str(flw_data.get('amount') or '0'))

    if flw_status != 'successful':
        payment.payment_status = Order.PaymentStatus.FAILED
        payment.flutterwave_transaction_id = str(transaction_id)
        payment.raw_response = flw_data
        payment.save()
        order = payment.order
        if order.payment_status != Order.PaymentStatus.SUCCESSFUL:
            order.payment_status = Order.PaymentStatus.FAILED
            order.save(update_fields=['payment_status', 'updated_at'])
        return {
            'verified': False,
            'status': flw_status or 'failed',
            'order': order,
            'detail': 'Payment was not successful.',
        }, status.HTTP_400_BAD_REQUEST

    if (
        flw_tx_ref != payment.transaction_reference
        or flw_currency != payment.currency
        or flw_amount < payment.amount
    ):
        payment.payment_status = Order.PaymentStatus.FAILED
        payment.flutterwave_transaction_id = str(transaction_id)
        payment.raw_response = flw_data
        payment.save()
        return {
            'verified': False,
            'order': payment.order,
            'detail': 'Payment amount, currency, or reference mismatch.',
        }, status.HTTP_400_BAD_REQUEST

    try:
        finalized_order, already_verified = finalize_verified_payment(
            payment, str(transaction_id), flw_data
        )
    except ValueError as exc:
        return {'verified': False, 'detail': str(exc)}, status.HTTP_409_CONFLICT

    refreshed = (
        Order.objects.filter(pk=finalized_order.pk)
        .prefetch_related('items__product', 'payments')
        .first()
    )
    return {
        'verified': True,
        'already_verified': already_verified,
        'order': refreshed,
    }, status.HTTP_200_OK


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def payment_verify_view(request):
    tx_ref = (
        request.query_params.get('tx_ref')
        or request.data.get('tx_ref')
        or ''
    ).strip()
    transaction_id = (
        request.query_params.get('transaction_id')
        or request.data.get('transaction_id')
        or ''
    ).strip()
    callback_status = (
        request.query_params.get('status')
        or request.data.get('status')
        or ''
    ).strip().lower()

    if not tx_ref:
        return Response(
            {'verified': False, 'detail': 'Missing transaction reference (tx_ref).'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    payment = get_object_or_404(
        Payment.objects.select_related('order'),
        transaction_reference=tx_ref,
        order__user=request.user,
    )

    result, http_status = _verify_and_finalize_payment(payment, transaction_id, callback_status)
    payload = {k: v for k, v in result.items() if k != 'order'}
    if result.get('order'):
        payload['order'] = OrderSerializer(result['order']).data
    return Response(payload, status=http_status)


@api_view(['POST'])
@permission_classes([AllowAny])
def flutterwave_webhook_view(request):
    secret_hash = settings.FLW_SECRET_HASH or ''
    signature = request.headers.get('verif-hash', '')
    if not secret_hash or not hmac.compare_digest(signature, secret_hash):
        return Response({'detail': 'Invalid webhook signature.'}, status=status.HTTP_401_UNAUTHORIZED)

    data = request.data.get('data') or {}
    tx_ref = str(data.get('tx_ref') or '').strip()
    transaction_id = str(data.get('id') or '').strip()
    event_status = str(data.get('status') or '').strip().lower()

    if not tx_ref:
        return Response({'received': True})

    payment = Payment.objects.select_related('order').filter(transaction_reference=tx_ref).first()
    if not payment:
        return Response({'received': True})

    _verify_and_finalize_payment(payment, transaction_id, event_status)
    return Response({'received': True})


@api_view(['POST'])
@permission_classes([IsAdminRole])
@parser_classes([MultiPartParser, FormParser])
def upload_image_view(request):
    uploaded = request.FILES.get('file') or request.FILES.get('image')
    try:
        result = upload_image_to_cloudinary(uploaded)
    except ValueError as exc:
        return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as exc:
        return Response(
            {'detail': f'Cloudinary upload failed: {exc}'},
            status=status.HTTP_502_BAD_GATEWAY,
        )
    return Response(result, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_stats_view(_request):
    total_customers = User.objects.filter(role=User.Role.CUSTOMER).count()
    total_products = Product.objects.count()
    total_orders = Order.objects.count()
    pending_orders = Order.objects.filter(order_status=Order.OrderStatus.PENDING).count()
    sales_agg = Order.objects.filter(
        payment_status=Order.PaymentStatus.SUCCESSFUL
    ).aggregate(total=Sum('total_amount'))
    successful_sales = sales_agg['total'] or Decimal('0.00')

    return Response(
        {
            'total_customers': total_customers,
            'total_products': total_products,
            'total_orders': total_orders,
            'successful_sales': f'{successful_sales:.2f}',
            'pending_orders': pending_orders,
            'currency': settings.STORE_CURRENCY,
        }
    )


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_products_view(_request):
    products = Product.objects.select_related('category').order_by('-created_at')
    return Response({'products': ProductSerializer(products, many=True).data})


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_customers_view(_request):
    customers = (
        User.objects.filter(role=User.Role.CUSTOMER)
        .annotate(
            order_count=Count('orders', distinct=True),
            total_spent=Sum(
                'orders__total_amount',
                filter=Q(orders__payment_status=Order.PaymentStatus.SUCCESSFUL),
            ),
        )
        .order_by('-created_at')
    )
    return Response({'customers': AdminCustomerSerializer(customers, many=True).data})


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_orders_view(request):
    queryset = (
        Order.objects.select_related('user')
        .prefetch_related('items__product', 'payments')
        .order_by('-created_at')
    )
    order_status = request.query_params.get('status', '').strip().upper()
    if order_status:
        queryset = queryset.filter(order_status=order_status)

    return Response({'orders': AdminOrderSerializer(queryset, many=True).data})


@api_view(['GET', 'PATCH'])
@permission_classes([IsAdminRole])
def admin_order_detail_view(request, order_id):
    order = get_object_or_404(
        Order.objects.select_related('user').prefetch_related('items__product', 'payments'),
        id=order_id,
    )
    if request.method == 'PATCH':
        serializer = AdminOrderStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order.order_status = serializer.validated_data['order_status']
        order.save(update_fields=['order_status', 'updated_at'])

    return Response({'order': AdminOrderSerializer(order).data})
