from django.db.models import Avg
from rest_framework import serializers
from shopnest_backend.utils import resolve_image_url, validate_image_file
from .models import FoodCategory, FoodItem, Restaurant


class FoodCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodCategory
        fields = ('id', 'name', 'slug', 'description', 'created_at')
        read_only_fields = ('id', 'slug', 'created_at')


class FoodItemSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)
    restaurant_owner = serializers.IntegerField(source='restaurant.owner_id', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    display_image = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = FoodItem
        fields = (
            'id',
            'restaurant',
            'restaurant_name',
            'restaurant_owner',
            'category',
            'category_name',
            'category_slug',
            'name',
            'description',
            'price',
            'is_available',
            'is_veg',
            'image',
            'image_url',
            'display_image',
            'review_count',
            'average_rating',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_image(self, value):
        return validate_image_file(value)

    def get_display_image(self, obj):
        return resolve_image_url(obj, self.context.get('request'))

    def get_review_count(self, obj):
        return obj.reviews.count()

    def get_average_rating(self, obj):
        agg = obj.reviews.aggregate(avg=Avg('rating'))['avg']
        return round(float(agg), 2) if agg is not None else None


class RestaurantSerializer(serializers.ModelSerializer):
    owner_name = serializers.SerializerMethodField()
    display_image = serializers.SerializerMethodField()
    menu_count = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = Restaurant
        fields = (
            'id',
            'owner',
            'owner_name',
            'name',
            'slug',
            'cuisine_type',
            'location',
            'contact_number',
            'description',
            'rating',
            'average_rating',
            'review_count',
            'delivery_time',
            'image',
            'image_url',
            'display_image',
            'is_popular',
            'is_active',
            'menu_count',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'owner', 'slug', 'created_at', 'updated_at')

    def validate_image(self, value):
        return validate_image_file(value)

    def get_owner_name(self, obj):
        return obj.owner.full_name if obj.owner else 'SHOPNEST Partner'

    def get_display_image(self, obj):
        return resolve_image_url(obj, self.context.get('request'))

    def get_menu_count(self, obj):
        return obj.menu_items.filter(is_available=True).count()

    def get_review_count(self, obj):
        return obj.reviews.count()

    def get_average_rating(self, obj):
        agg = obj.reviews.aggregate(avg=Avg('rating'))['avg']
        return round(float(agg), 2) if agg is not None else None
