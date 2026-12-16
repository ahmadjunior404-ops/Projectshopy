from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.utils.text import slugify
from rest_framework import serializers

from .models import CartItem, Category, Order, OrderItem, Payment, Product, User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'name', 'phone', 'role', 'created_at')
        read_only_fields = ('id', 'email', 'role', 'created_at')


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True, default='')
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized

    def validate_password(self, value):
        validate_password(value)
        return value

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('confirm_password'):
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password', None)
        return User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            name=validated_data['name'].strip(),
            phone=validated_data.get('phone', '').strip(),
            role=User.Role.CUSTOMER,
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email', '').strip().lower()
        password = attrs.get('password', '')
        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError('Invalid email or password.')
        if not user.is_active:
            raise serializers.ValidationError('This account is disabled.')
        attrs['user'] = user
        return attrs


class CategorySummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'slug')


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description', 'image_url', 'product_count')


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySummarySerializer(read_only=True)

    class Meta:
        model = Product
        fields = (
            'id',
            'name',
            'slug',
            'brand',
            'sku',
            'description',
            'price',
            'stock',
            'image_url',
            'specs',
            'is_featured',
            'is_active',
            'category',
            'created_at',
        )


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ('id', 'product', 'quantity', 'line_total', 'updated_at')

    def get_line_total(self, obj):
        return f'{obj.product.price * obj.quantity:.2f}'


class CartAddItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, default=1)


class CartUpdateItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=0)


class CartMergeSerializer(serializers.Serializer):
    items = CartAddItemSerializer(many=True)


class OrderCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone_number = serializers.CharField(max_length=30)
    delivery_address = serializers.CharField(max_length=500)
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)


class OrderItemSerializer(serializers.ModelSerializer):
    product_slug = serializers.CharField(source='product.slug', read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            'id',
            'product_id',
            'product_slug',
            'product_name',
            'product_image_url',
            'unit_price',
            'quantity',
            'subtotal',
        )


class PaymentSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = (
            'id',
            'transaction_reference',
            'flutterwave_transaction_id',
            'amount',
            'currency',
            'payment_status',
            'created_at',
        )


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payments = PaymentSummarySerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            'id',
            'order_reference',
            'full_name',
            'email',
            'phone_number',
            'delivery_address',
            'city',
            'state',
            'subtotal',
            'delivery_fee',
            'total_amount',
            'currency',
            'payment_status',
            'order_status',
            'items',
            'payments',
            'created_at',
            'updated_at',
        )


class PaymentInitializeSerializer(serializers.Serializer):
    order_id = serializers.IntegerField(min_value=1)


def _unique_slug(model_cls, base_text, instance_id=None):
    base_slug = slugify(base_text) or 'item'
    slug = base_slug
    counter = 2
    while model_cls.objects.filter(slug=slug).exclude(pk=instance_id).exists():
        slug = f'{base_slug}-{counter}'
        counter += 1
    return slug


class AdminCategoryWriteSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description', 'image_url')

    def validate(self, attrs):
        name = attrs.get('name', getattr(self.instance, 'name', ''))
        raw_slug = attrs.get('slug')
        if not raw_slug and name:
            attrs['slug'] = _unique_slug(
                Category, name, instance_id=getattr(self.instance, 'id', None)
            )
        elif raw_slug:
            attrs['slug'] = _unique_slug(
                Category, raw_slug, instance_id=getattr(self.instance, 'id', None)
            )
        return attrs


class AdminProductWriteSerializer(serializers.ModelSerializer):
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source='category',
    )
    slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Product
        fields = (
            'id',
            'category_id',
            'name',
            'slug',
            'brand',
            'sku',
            'description',
            'price',
            'stock',
            'image_url',
            'specs',
            'is_featured',
            'is_active',
        )

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError('Price must be greater than 0.')
        return value

    def validate(self, attrs):
        name = attrs.get('name', getattr(self.instance, 'name', ''))
        raw_slug = attrs.get('slug')
        if not raw_slug and (self.instance is None or 'name' in attrs):
            attrs['slug'] = _unique_slug(
                Product, name, instance_id=getattr(self.instance, 'id', None)
            )
        elif raw_slug:
            attrs['slug'] = _unique_slug(
                Product, raw_slug, instance_id=getattr(self.instance, 'id', None)
            )
        return attrs


class AdminCustomerSerializer(serializers.ModelSerializer):
    order_count = serializers.IntegerField(read_only=True, default=0)
    total_spent = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True, default='0.00'
    )

    class Meta:
        model = User
        fields = ('id', 'name', 'email', 'phone', 'role', 'is_active', 'order_count', 'total_spent', 'created_at')


class AdminOrderSerializer(OrderSerializer):
    customer_name = serializers.CharField(source='user.name', read_only=True)
    customer_email = serializers.EmailField(source='user.email', read_only=True)

    class Meta(OrderSerializer.Meta):
        fields = OrderSerializer.Meta.fields + ('customer_name', 'customer_email')


class AdminOrderStatusSerializer(serializers.Serializer):
    order_status = serializers.ChoiceField(choices=Order.OrderStatus.choices)
