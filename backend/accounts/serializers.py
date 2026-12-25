from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import UserAddress

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'email',
            'full_name',
            'phone',
            'saved_address',
            'city',
            'postal_code',
            'is_staff',
            'is_superuser',
            'is_active',
            'created_at',
        )
        read_only_fields = ('id', 'email', 'is_staff', 'is_superuser', 'created_at')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ('full_name', 'email', 'phone', 'password', 'confirm_password')

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        validate_password(attrs['password'])
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        email = validated_data['email']
        base_username = email.split('@')[0]
        username = base_username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f'{base_username}{counter}'
            counter += 1

        user = User.objects.create_user(
            username=username,
            email=email,
            full_name=validated_data['full_name'],
            phone=validated_data.get('phone', ''),
            password=validated_data['password'],
        )
        return user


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
            raise serializers.ValidationError('This account has been deactivated.')
        attrs['user'] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True, min_length=6)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'New passwords do not match.'})
        validate_password(attrs['new_password'])
        return attrs


class UserAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserAddress
        fields = (
            'id',
            'label',
            'full_name',
            'phone',
            'address_line',
            'city',
            'postal_code',
            'is_default',
            'created_at',
        )
        read_only_fields = ('id', 'created_at')


class AdminUserSerializer(serializers.ModelSerializer):
    orders_count = serializers.SerializerMethodField()
    products_count = serializers.SerializerMethodField()
    restaurants_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'email',
            'full_name',
            'phone',
            'saved_address',
            'city',
            'postal_code',
            'is_staff',
            'is_superuser',
            'is_active',
            'orders_count',
            'products_count',
            'restaurants_count',
            'created_at',
        )
        read_only_fields = ('id', 'email', 'username', 'created_at')

    def get_orders_count(self, obj):
        return obj.orders.count()

    def get_products_count(self, obj):
        return obj.products.count()

    def get_restaurants_count(self, obj):
        return obj.restaurants.count()
