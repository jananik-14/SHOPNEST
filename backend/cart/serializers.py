from decimal import Decimal
from rest_framework import serializers
from shopnest_backend.utils import resolve_image_url
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    item_name = serializers.SerializerMethodField()
    item_image = serializers.SerializerMethodField()
    unit_price = serializers.SerializerMethodField()
    line_total = serializers.SerializerMethodField()
    available = serializers.SerializerMethodField()
    max_stock = serializers.SerializerMethodField()
    restaurant_name = serializers.SerializerMethodField()
    category_name = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = (
            'id',
            'item_type',
            'product',
            'food_item',
            'item_name',
            'item_image',
            'restaurant_name',
            'category_name',
            'unit_price',
            'quantity',
            'line_total',
            'available',
            'max_stock',
            'created_at',
        )

    def get_item_name(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.name
        if obj.item_type == 'food' and obj.food_item:
            return obj.food_item.name
        return 'Item'

    def get_item_image(self, obj):
        request = self.context.get('request')
        target = obj.product if obj.item_type == 'product' else obj.food_item
        return resolve_image_url(target, request) if target else ''

    def get_unit_price(self, obj):
        return f'{obj.unit_price:.2f}'

    def get_line_total(self, obj):
        return f'{obj.line_total:.2f}'

    def get_available(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.is_active and obj.product.stock > 0
        if obj.item_type == 'food' and obj.food_item:
            return obj.food_item.is_available and obj.food_item.restaurant.is_active
        return False

    def get_max_stock(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.stock
        return 50

    def get_restaurant_name(self, obj):
        if obj.item_type == 'food' and obj.food_item:
            return obj.food_item.restaurant.name
        return ''

    def get_category_name(self, obj):
        if obj.item_type == 'product' and obj.product:
            return obj.product.category.name
        if obj.item_type == 'food' and obj.food_item:
            return obj.food_item.category.name
        return ''


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    item_count = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()
    delivery_charge = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ('id', 'items', 'item_count', 'subtotal', 'delivery_charge', 'total_amount', 'updated_at')

    def get_item_count(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def _calc_subtotal(self, obj):
        return sum((Decimal(item.line_total) for item in obj.items.all()), Decimal('0.00'))

    def get_subtotal(self, obj):
        return f'{self._calc_subtotal(obj):.2f}'

    def get_delivery_charge(self, obj):
        subtotal = self._calc_subtotal(obj)
        if subtotal == Decimal('0.00'):
            return '0.00'
        charge = Decimal('0.00') if subtotal >= Decimal('499.00') else Decimal('40.00')
        return f'{charge:.2f}'

    def get_total_amount(self, obj):
        subtotal = self._calc_subtotal(obj)
        if subtotal == Decimal('0.00'):
            return '0.00'
        charge = Decimal('0.00') if subtotal >= Decimal('499.00') else Decimal('40.00')
        return f'{(subtotal + charge):.2f}'
