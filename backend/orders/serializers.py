from rest_framework import serializers
from .models import Order, OrderItem, Review


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    item_name = serializers.CharField(source='order_item.item_name', read_only=True)
    order_id = serializers.CharField(source='order_item.order.order_id', read_only=True)
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)

    class Meta:
        model = Review
        fields = (
            'id',
            'user',
            'user_name',
            'user_email',
            'order_item',
            'order_id',
            'item_type',
            'product',
            'food_item',
            'restaurant',
            'restaurant_name',
            'item_name',
            'rating',
            'comment',
            'created_at',
            'updated_at',
        )
        read_only_fields = (
            'id',
            'user',
            'order_item',
            'item_type',
            'product',
            'food_item',
            'restaurant',
            'created_at',
            'updated_at',
        )


class OrderItemSerializer(serializers.ModelSerializer):
    seller_name = serializers.SerializerMethodField()
    review = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = (
            'id',
            'seller',
            'seller_name',
            'restaurant',
            'item_type',
            'product',
            'food_item',
            'item_name',
            'item_image',
            'restaurant_name',
            'unit_price',
            'quantity',
            'total_price',
            'item_status',
            'review',
        )

    def get_seller_name(self, obj):
        if obj.seller:
            return obj.seller.full_name
        if obj.restaurant and obj.restaurant.owner:
            return obj.restaurant.owner.full_name
        return 'SHOPNEST Official'

    def get_review(self, obj):
        try:
            rev = obj.review
        except Review.DoesNotExist:
            return None
        return {
            'id': rev.id,
            'rating': rev.rating,
            'comment': rev.comment,
            'created_at': rev.created_at,
            'updated_at': rev.updated_at,
        }


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Order
        fields = (
            'id',
            'order_id',
            'user',
            'user_email',
            'customer_name',
            'phone',
            'delivery_address',
            'city',
            'postal_code',
            'order_notes',
            'payment_method',
            'subtotal',
            'delivery_charge',
            'total_amount',
            'status',
            'items',
            'created_at',
            'updated_at',
        )
        read_only_fields = (
            'id',
            'order_id',
            'user',
            'subtotal',
            'delivery_charge',
            'total_amount',
            'status',
            'created_at',
            'updated_at',
        )


class PlaceOrderSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=20)
    delivery_address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    postal_code = serializers.CharField(max_length=20)
    order_notes = serializers.CharField(required=False, allow_blank=True, default='')
    payment_method = serializers.ChoiceField(
        choices=['Cash on Delivery', 'Payment on Delivery'],
        required=False,
        default='Cash on Delivery',
    )
