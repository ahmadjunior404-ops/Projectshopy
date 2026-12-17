from decimal import Decimal
from unittest.mock import patch

from django.conf import settings
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from .models import CartItem, Category, Order, OrderItem, Payment, Product, User


class AuthAndProfileTests(APITestCase):
    """Covers registration, login, token refresh, profile updates, and RBAC."""

    def test_register_login_refresh_and_profile_update(self):
        mismatch_res = self.client.post(
            '/api/auth/register/',
            {
                'name': 'Ada Lovelace',
                'email': 'Ada@Example.com',
                'password': 'StrongPassword123!',
                'confirm_password': 'DifferentPassword123!',
            },
            format='json',
        )
        self.assertEqual(mismatch_res.status_code, status.HTTP_400_BAD_REQUEST)

        register_res = self.client.post(
            '/api/auth/register/',
            {
                'name': 'Ada Lovelace',
                'email': 'Ada@Example.com',
                'phone': '+2348012345678',
                'password': 'StrongPassword123!',
                'confirm_password': 'StrongPassword123!',
            },
            format='json',
        )
        self.assertEqual(register_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(register_res.data['user']['email'], 'ada@example.com')
        self.assertEqual(register_res.data['user']['role'], User.Role.CUSTOMER)
        self.assertIn('access', register_res.data)
        self.assertIn('refresh', register_res.data)

        duplicate_res = self.client.post(
            '/api/auth/register/',
            {
                'name': 'Duplicate User',
                'email': 'ada@example.com',
                'password': 'StrongPassword123!',
                'confirm_password': 'StrongPassword123!',
            },
            format='json',
        )
        self.assertEqual(duplicate_res.status_code, status.HTTP_400_BAD_REQUEST)

        login_res = self.client.post(
            '/api/auth/login/',
            {'email': 'ada@example.com', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        access = login_res.data['access']
        refresh = login_res.data['refresh']

        refresh_res = self.client.post(
            '/api/auth/refresh/',
            {'refresh': refresh},
            format='json',
        )
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_res.data)

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        profile_res = self.client.patch(
            '/api/auth/profile/',
            {'name': 'Ada Byron', 'phone': '+2348099999999'},
            format='json',
        )
        self.assertEqual(profile_res.status_code, status.HTTP_200_OK)
        self.assertEqual(profile_res.data['user']['name'], 'Ada Byron')
        self.assertEqual(profile_res.data['user']['phone'], '+2348099999999')

    def test_private_endpoints_require_auth(self):
        self.assertEqual(self.client.get('/api/auth/profile/').status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.client.get('/api/cart/').status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.client.get('/api/orders/').status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.client.get('/api/admin/stats/').status_code, status.HTTP_401_UNAUTHORIZED)


class CatalogAndAdminCrudTests(APITestCase):
    """Covers public catalog search/filter/sort and admin-only product/category CRUD."""

    def setUp(self):
        self.customer = User.objects.create_user(
            email='buyer@example.com',
            password='Password123!',
            name='Buyer',
        )
        self.admin = User.objects.create_superuser(
            email='admin@example.com',
            password='AdminPassword123!',
            name='Admin User',
        )
        self.phones = Category.objects.create(
            name='Smartphones',
            slug='smartphones',
            description='Phones',
        )
        self.audio = Category.objects.create(
            name='Audio',
            slug='audio',
            description='Headphones',
        )
        self.phone_item = Product.objects.create(
            category=self.phones,
            name='iPhone 15 Pro',
            slug='iphone-15-pro',
            brand='Apple',
            sku='APL-15P',
            description='Pro phone',
            price=Decimal('1500000.00'),
            stock=5,
            is_featured=True,
        )
        self.audio_item = Product.objects.create(
            category=self.audio,
            name='Sony XM5',
            slug='sony-xm5',
            brand='Sony',
            sku='SNY-XM5',
            description='ANC headphones',
            price=Decimal('450000.00'),
            stock=8,
            is_featured=False,
        )

    def test_catalog_search_filter_and_sort(self):
        res_all = self.client.get('/api/products/?sort=price_asc')
        self.assertEqual(res_all.status_code, status.HTTP_200_OK)
        names = [p['name'] for p in res_all.data['products']]
        self.assertEqual(names, ['Sony XM5', 'iPhone 15 Pro'])

        res_cat = self.client.get('/api/products/?category=smartphones')
        self.assertEqual(len(res_cat.data['products']), 1)
        self.assertEqual(res_cat.data['products'][0]['slug'], 'iphone-15-pro')

        res_search = self.client.get('/api/products/?q=Sony')
        self.assertEqual(len(res_search.data['products']), 1)
        self.assertEqual(res_search.data['products'][0]['sku'], 'SNY-XM5')

        res_detail = self.client.get(f'/api/products/{self.phone_item.id}/')
        self.assertEqual(res_detail.status_code, status.HTTP_200_OK)
        self.assertEqual(res_detail.data['product']['slug'], 'iphone-15-pro')

    def test_search_excludes_description_only_matches_and_supports_multiword(self):
        laptops = Category.objects.create(name='Laptops & Workstations', slug='laptops')
        power = Category.objects.create(name='Wearables & Power', slug='wearables-power')

        Product.objects.create(
            category=laptops,
            name='MacBook Air 13 M3',
            slug='macbook-air-13-m3',
            sku='APL-MBA-13',
            brand='Apple',
            price='1850000.00',
            stock=4,
            description='Lightweight laptop with Apple M3 chip.',
            is_active=True,
        )
        Product.objects.create(
            category=power,
            name='Anker Prime 250W Power Bank',
            slug='anker-prime-250w-power-bank',
            sku='ANK-PB-250',
            brand='Anker',
            price='245000.00',
            stock=10,
            description='High-output portable charger for laptops and phones.',
            is_active=True,
        )

        res_laptop = self.client.get('/api/products/?q=laptop')
        self.assertEqual(res_laptop.status_code, status.HTTP_200_OK)
        laptop_names = [p['name'] for p in res_laptop.data['products']]
        self.assertEqual(laptop_names, ['MacBook Air 13 M3'])

        res_multi = self.client.get('/api/products/?q=macbook%20air')
        self.assertEqual(res_multi.status_code, status.HTTP_200_OK)
        self.assertEqual([p['name'] for p in res_multi.data['products']], ['MacBook Air 13 M3'])

    def test_customer_cannot_mutate_catalog(self):
        self.client.force_authenticate(user=self.customer)
        res = self.client.post(
            '/api/products/',
            {
                'category_id': self.phones.id,
                'name': 'Blocked Item',
                'sku': 'BLK-1',
                'description': 'Should fail',
                'price': '1000.00',
                'stock': 2,
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        cat_res = self.client.post(
            '/api/categories/',
            {'name': 'Blocked Cat'},
            format='json',
        )
        self.assertEqual(cat_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_crud_products_and_archive_ordered_product(self):
        self.client.force_authenticate(user=self.admin)
        create_res = self.client.post(
            '/api/products/',
            {
                'category_id': self.audio.id,
                'name': 'AirPods Pro 2',
                'brand': 'Apple',
                'sku': 'APL-APP2',
                'description': 'Wireless earbuds',
                'price': '350000.00',
                'stock': 10,
                'image_url': 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
                'is_featured': True,
            },
            format='json',
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        created_id = create_res.data['product']['id']

        patch_res = self.client.patch(
            f'/api/products/{created_id}/',
            {'stock': 12, 'price': '360000.00'},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['product']['stock'], 12)

        del_res = self.client.delete(f'/api/products/{created_id}/')
        self.assertEqual(del_res.status_code, status.HTTP_200_OK)
        self.assertFalse(del_res.data['archived'])
        self.assertFalse(Product.objects.filter(id=created_id).exists())

        order = Order.objects.create(
            user=self.customer,
            order_reference='ORD-ARCHIVE-TEST',
            full_name='Buyer',
            email='buyer@example.com',
            phone_number='08012345678',
            delivery_address='12 Broad St',
            city='Lagos',
            state='Lagos',
            subtotal=self.phone_item.price,
            delivery_fee=Decimal('3500.00'),
            total_amount=self.phone_item.price + Decimal('3500.00'),
        )
        OrderItem.objects.create(
            order=order,
            product=self.phone_item,
            product_name=self.phone_item.name,
            unit_price=self.phone_item.price,
            quantity=1,
            subtotal=self.phone_item.price,
        )
        archive_res = self.client.delete(f'/api/products/{self.phone_item.id}/')
        self.assertEqual(archive_res.status_code, status.HTTP_200_OK)
        self.assertTrue(archive_res.data['archived'])
        self.phone_item.refresh_from_db()
        self.assertFalse(self.phone_item.is_active)


class CartCheckoutAndPaymentTests(APITestCase):
    """Covers cart limits, server-calculated totals, order isolation, and Flutterwave safeguards."""

    def setUp(self):
        self.user_a = User.objects.create_user(
            email='usera@example.com',
            password='Password123!',
            name='User A',
        )
        self.user_b = User.objects.create_user(
            email='userb@example.com',
            password='Password123!',
            name='User B',
        )
        self.admin = User.objects.create_superuser(
            email='admin@example.com',
            password='AdminPassword123!',
            name='Admin',
        )
        self.category = Category.objects.create(name='Laptops', slug='laptops')
        self.product = Product.objects.create(
            category=self.category,
            name='MacBook Air M3',
            slug='macbook-air-m3',
            brand='Apple',
            sku='APL-MBA-M3',
            description='Ultrabook',
            price=Decimal('1000000.00'),
            stock=3,
        )

    def test_cart_enforces_stock_and_merge(self):
        self.client.force_authenticate(user=self.user_a)

        add_ok = self.client.post(
            '/api/cart/items/',
            {'product_id': self.product.id, 'quantity': 2},
            format='json',
        )
        self.assertEqual(add_ok.status_code, status.HTTP_200_OK)
        self.assertEqual(add_ok.data['item_count'], 2)
        self.assertEqual(add_ok.data['subtotal'], '2000000.00')
        item_id = add_ok.data['items'][0]['id']

        too_many_add = self.client.post(
            '/api/cart/items/',
            {'product_id': self.product.id, 'quantity': 2},
            format='json',
        )
        self.assertEqual(too_many_add.status_code, status.HTTP_400_BAD_REQUEST)

        too_many_patch = self.client.patch(
            f'/api/cart/items/{item_id}/',
            {'quantity': 5},
            format='json',
        )
        self.assertEqual(too_many_patch.status_code, status.HTTP_400_BAD_REQUEST)

        merge_res = self.client.post(
            '/api/cart/merge/',
            {'items': [{'product_id': self.product.id, 'quantity': 5}]},
            format='json',
        )
        self.assertEqual(merge_res.status_code, status.HTTP_200_OK)
        self.assertEqual(merge_res.data['item_count'], 3)

    def test_checkout_ignores_client_totals_and_isolates_orders(self):
        self.client.force_authenticate(user=self.user_a)
        CartItem.objects.create(user=self.user_a, product=self.product, quantity=2)

        order_res = self.client.post(
            '/api/orders/',
            {
                'full_name': 'User A',
                'email': 'usera@example.com',
                'phone_number': '08011112222',
                'delivery_address': '10 Marina Road',
                'city': 'Lagos',
                'state': 'Lagos',
                'subtotal': '1.00',
                'total_amount': '1.00',
            },
            format='json',
        )
        self.assertEqual(order_res.status_code, status.HTTP_201_CREATED)
        order = order_res.data['order']
        self.assertEqual(order['subtotal'], '2000000.00')
        self.assertEqual(order['delivery_fee'], '3500.00')
        self.assertEqual(order['total_amount'], '2003500.00')

        # Price snapshot remains intact even if product price changes later.
        self.product.price = Decimal('1250000.00')
        self.product.save()
        detail_res = self.client.get(f"/api/orders/{order['id']}/")
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_res.data['order']['items'][0]['unit_price'], '1000000.00')

        # Another customer cannot access User A's order.
        self.client.force_authenticate(user=self.user_b)
        forbidden_detail = self.client.get(f"/api/orders/{order['id']}/")
        self.assertEqual(forbidden_detail.status_code, status.HTTP_404_NOT_FOUND)

    @patch('api.views.verify_flutterwave_transaction')
    @patch('api.views.initialize_flutterwave_payment')
    def test_payment_verify_deducts_stock_once_and_handles_failure(self, mock_init, mock_verify):
        mock_init.return_value = 'https://checkout.flutterwave.com/pay/mock-link'
        self.client.force_authenticate(user=self.user_a)
        CartItem.objects.create(user=self.user_a, product=self.product, quantity=2)

        order_res = self.client.post(
            '/api/orders/',
            {
                'full_name': 'User A',
                'email': 'usera@example.com',
                'phone_number': '08011112222',
                'delivery_address': '10 Marina Road',
                'city': 'Lagos',
                'state': 'Lagos',
            },
            format='json',
        )
        order_id = order_res.data['order']['id']
        expected_total = order_res.data['order']['total_amount']

        init_res = self.client.post('/api/payments/initialize/', {'order_id': order_id}, format='json')
        self.assertEqual(init_res.status_code, status.HTTP_200_OK)
        tx_ref = init_res.data['transaction_reference']

        # Failed payment must not mark order paid or deduct stock.
        mock_verify.return_value = {
            'status': 'failed',
            'tx_ref': tx_ref,
            'currency': 'NGN',
            'amount': expected_total,
        }
        fail_res = self.client.get(f'/api/payments/verify/?tx_ref={tx_ref}&transaction_id=999')
        self.assertEqual(fail_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(fail_res.data['verified'])
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)

        # Successful payment marks paid, deducts stock, clears cart, and guards duplicates.
        mock_verify.return_value = {
            'status': 'successful',
            'tx_ref': tx_ref,
            'currency': 'NGN',
            'amount': expected_total,
        }
        ok_res = self.client.get(f'/api/payments/verify/?tx_ref={tx_ref}&transaction_id=1001')
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.assertTrue(ok_res.data['verified'])
        self.assertFalse(ok_res.data['already_verified'])
        self.assertEqual(ok_res.data['order']['payment_status'], Order.PaymentStatus.SUCCESSFUL)
        self.assertEqual(ok_res.data['order']['order_status'], Order.OrderStatus.PROCESSING)

        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 1)
        self.assertFalse(CartItem.objects.filter(user=self.user_a).exists())

        # Re-verifying the same transaction must not deduct stock a second time.
        dup_res = self.client.get(f'/api/payments/verify/?tx_ref={tx_ref}&transaction_id=1001')
        self.assertEqual(dup_res.status_code, status.HTTP_200_OK)
        self.assertTrue(dup_res.data['already_verified'])
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 1)

    @override_settings(FLW_SECRET_HASH='test-webhook-secret')
    @patch('api.views.verify_flutterwave_transaction')
    def test_webhook_rejects_bad_signature_and_accepts_valid_event(self, mock_verify):
        order = Order.objects.create(
            user=self.user_a,
            order_reference='ORD-WH-1',
            full_name='User A',
            email='usera@example.com',
            phone_number='08011112222',
            delivery_address='10 Marina Road',
            city='Lagos',
            state='Lagos',
            subtotal=Decimal('1000000.00'),
            delivery_fee=Decimal('3500.00'),
            total_amount=Decimal('1003500.00'),
        )
        OrderItem.objects.create(
            order=order,
            product=self.product,
            product_name=self.product.name,
            unit_price=self.product.price,
            quantity=1,
            subtotal=self.product.price,
        )
        payment = Payment.objects.create(
            order=order,
            transaction_reference='FLW-ORD-WH-1-ABC123',
            amount=order.total_amount,
            currency='NGN',
        )

        bad_sig = self.client.post(
            '/api/webhooks/flutterwave/',
            {'data': {'tx_ref': payment.transaction_reference, 'id': '777', 'status': 'successful'}},
            format='json',
            HTTP_VERIF_HASH='wrong-hash',
        )
        self.assertEqual(bad_sig.status_code, status.HTTP_401_UNAUTHORIZED)

        mock_verify.return_value = {
            'status': 'successful',
            'tx_ref': payment.transaction_reference,
            'currency': 'NGN',
            'amount': '1003500.00',
        }
        good_sig = self.client.post(
            '/api/webhooks/flutterwave/',
            {'data': {'tx_ref': payment.transaction_reference, 'id': '777', 'status': 'successful'}},
            format='json',
            HTTP_VERIF_HASH='test-webhook-secret',
        )
        self.assertEqual(good_sig.status_code, status.HTTP_200_OK)
        order.refresh_from_db()
        self.assertEqual(order.payment_status, Order.PaymentStatus.SUCCESSFUL)


class CloudinaryAndAdminDashboardTests(APITestCase):
    """Covers Cloudinary upload validation/auth and admin dashboard stats & order status updates."""

    def setUp(self):
        self.customer = User.objects.create_user(
            email='cust@example.com',
            password='Password123!',
            name='Customer',
        )
        self.admin = User.objects.create_superuser(
            email='admin@example.com',
            password='AdminPassword123!',
            name='Admin',
        )

    def test_upload_requires_admin_and_validates_type(self):
        file_obj = SimpleUploadedFile('photo.jpg', b'fake-jpeg-bytes', content_type='image/jpeg')

        self.client.force_authenticate(user=self.customer)
        cust_res = self.client.post('/api/uploads/', {'file': file_obj}, format='multipart')
        self.assertEqual(cust_res.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        bad_file = SimpleUploadedFile('doc.txt', b'plain-text', content_type='text/plain')
        with override_settings(
            CLOUDINARY_CLOUD_NAME='demo',
            CLOUDINARY_API_KEY='key',
            CLOUDINARY_API_SECRET='secret',
        ):
            bad_res = self.client.post('/api/uploads/', {'file': bad_file}, format='multipart')
            self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

    @patch('api.services.cloudinary.uploader.upload')
    def test_admin_upload_cloudinary_success(self, mock_upload):
        mock_upload.return_value = {
            'secure_url': 'https://res.cloudinary.com/demo/image/upload/v1/product.jpg',
            'public_id': 'torilo_store/products/product',
        }
        self.client.force_authenticate(user=self.admin)
        img = SimpleUploadedFile('product.jpg', b'\xff\xd8\xff\xe0test', content_type='image/jpeg')

        with override_settings(
            CLOUDINARY_CLOUD_NAME='demo',
            CLOUDINARY_API_KEY='key',
            CLOUDINARY_API_SECRET='secret',
        ):
            res = self.client.post('/api/uploads/', {'file': img}, format='multipart')

        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            res.data['image_url'],
            'https://res.cloudinary.com/demo/image/upload/v1/product.jpg',
        )

    def test_admin_stats_and_order_status_update(self):
        order = Order.objects.create(
            user=self.customer,
            order_reference='ORD-ADMIN-1',
            full_name='Customer',
            email='cust@example.com',
            phone_number='08011112222',
            delivery_address='5 Adeola Odeku',
            city='Lagos',
            state='Lagos',
            subtotal=Decimal('50000.00'),
            delivery_fee=Decimal('3500.00'),
            total_amount=Decimal('53500.00'),
            payment_status=Order.PaymentStatus.SUCCESSFUL,
            order_status=Order.OrderStatus.PENDING,
        )

        self.client.force_authenticate(user=self.admin)
        stats_res = self.client.get('/api/admin/stats/')
        self.assertEqual(stats_res.status_code, status.HTTP_200_OK)
        self.assertEqual(stats_res.data['total_customers'], 1)
        self.assertEqual(stats_res.data['total_orders'], 1)
        self.assertEqual(stats_res.data['successful_sales'], '53500.00')
        self.assertEqual(stats_res.data['pending_orders'], 1)

        patch_res = self.client.patch(
            f'/api/admin/orders/{order.id}/',
            {'order_status': Order.OrderStatus.SHIPPED},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['order']['order_status'], Order.OrderStatus.SHIPPED)
