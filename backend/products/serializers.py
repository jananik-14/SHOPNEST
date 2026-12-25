from django.db.models import Avg
from rest_framework import serializers
from shopnest_backend.utils import resolve_image_url, validate_image_file
from .models import Product, ProductCategory


class ProductCategorySerializer(serializers.ModelSerializer):
    display_image = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = ProductCategory
        fields = (
            'id',
            'name',
            'slug',
            'description',
            'icon',
            'image',
            'image_url',
            'display_image',
            'product_count',
            'created_at',
        )
        read_only_fields = ('id', 'slug', 'created_at')

    def validate_image(self, value):
        return validate_image_file(value)

    def get_display_image(self, obj):
        return resolve_image_url(obj, self.context.get('request'))

    def get_review_count(self, obj):
        return obj.reviews.count()

    def get_average_rating(self, obj):
        agg = obj.reviews.aggregate(avg=Avg('rating'))['avg']
        return round(float(agg), 2) if agg is not None else None

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class ProductSerializer(serializers.ModelSerializer):
    seller_name = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    display_image = serializers.SerializerMethodField()
    in_stock = serializers.BooleanField(read_only=True)
    review_count = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            'id',
            'seller',
            'seller_name',
            'category',
            'category_name',
            'category_slug',
            'name',
            'slug',
            'description',
            'price',
            'stock',
            'in_stock',
            'rating',
            'average_rating',
            'review_count',
            'image',
            'image_url',
            'display_image',
            'is_featured',
            'is_active',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'seller', 'slug', 'created_at', 'updated_at')

    def validate_image(self, value):
        return validate_image_file(value)

    def get_seller_name(self, obj):
        return obj.seller.full_name if obj.seller else 'SHOPNEST Official'

    def get_display_image(self, obj):
        return resolve_image_url(obj, self.context.get('request'))

    def get_review_count(self, obj):
        return obj.reviews.count()

    def get_average_rating(self, obj):
        agg = obj.reviews.aggregate(avg=Avg('rating'))['avg']
        return round(float(agg), 2) if agg is not None else None
