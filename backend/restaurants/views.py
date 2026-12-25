from django.db.models import Q
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from products.views import IsAdminOrReadOnly
from .models import FoodCategory, FoodItem, Restaurant
from .serializers import FoodCategorySerializer, FoodItemSerializer, RestaurantSerializer


class IsRestaurantOwnerOrAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_staff:
            return True
        return obj.owner_id == request.user.id


class IsFoodOwnerOrAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_staff:
            return True
        return obj.restaurant.owner_id == request.user.id


class FoodCategoryViewSet(viewsets.ModelViewSet):
    queryset = FoodCategory.objects.all().order_by('name')
    serializer_class = FoodCategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class RestaurantViewSet(viewsets.ModelViewSet):
    serializer_class = RestaurantSerializer
    permission_classes = [IsRestaurantOwnerOrAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def get_queryset(self):
        queryset = Restaurant.objects.select_related('owner').all()
        mine = self.request.query_params.get('mine', '').strip().lower()
        is_admin = bool(self.request.user and self.request.user.is_authenticated and self.request.user.is_staff)

        if mine in ('true', '1', 'yes') and self.request.user and self.request.user.is_authenticated:
            queryset = queryset.filter(owner=self.request.user)
        elif not is_admin:
            queryset = queryset.filter(is_active=True)

        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(cuisine_type__icontains=search)
                | Q(location__icontains=search)
                | Q(description__icontains=search)
            )

        cuisine = self.request.query_params.get('cuisine', '').strip()
        if cuisine:
            queryset = queryset.filter(cuisine_type__icontains=cuisine)

        min_rating = self.request.query_params.get('min_rating', '').strip()
        if min_rating:
            try:
                queryset = queryset.filter(rating__gte=float(min_rating))
            except ValueError:
                pass

        popular = self.request.query_params.get('popular', '').strip().lower()
        if popular in ('true', '1', 'yes'):
            queryset = queryset.filter(is_popular=True)

        return queryset.order_by('-rating', 'name')

    @action(detail=True, methods=['get'])
    def menu(self, request, pk=None):
        restaurant = self.get_object()
        items = restaurant.menu_items.select_related('category', 'restaurant').all()
        search = request.query_params.get('search', '').strip()
        if search:
            items = items.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )
        category = request.query_params.get('category', '').strip()
        if category:
            if category.isdigit():
                items = items.filter(category_id=int(category))
            else:
                items = items.filter(category__slug=category)

        return Response({
            'restaurant': RestaurantSerializer(restaurant, context={'request': request}).data,
            'menu_items': FoodItemSerializer(items, many=True, context={'request': request}).data,
        })


class FoodItemViewSet(viewsets.ModelViewSet):
    serializer_class = FoodItemSerializer
    permission_classes = [IsFoodOwnerOrAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        restaurant = serializer.validated_data['restaurant']
        if not self.request.user.is_staff and restaurant.owner_id != self.request.user.id:
            raise PermissionDenied('You can only add food items to your own restaurants.')
        serializer.save()

    def perform_update(self, serializer):
        restaurant = serializer.validated_data.get('restaurant', serializer.instance.restaurant)
        if not self.request.user.is_staff and restaurant.owner_id != self.request.user.id:
            raise PermissionDenied('You can only manage food items for your own restaurants.')
        serializer.save()

    def get_queryset(self):
        queryset = FoodItem.objects.select_related('restaurant', 'category').all()
        mine = self.request.query_params.get('mine', '').strip().lower()
        if mine in ('true', '1', 'yes') and self.request.user and self.request.user.is_authenticated:
            queryset = queryset.filter(restaurant__owner=self.request.user)

        restaurant_id = self.request.query_params.get('restaurant', '').strip()
        if restaurant_id:
            if restaurant_id.isdigit():
                queryset = queryset.filter(restaurant_id=int(restaurant_id))
            else:
                queryset = queryset.filter(restaurant__slug=restaurant_id)

        category = self.request.query_params.get('category', '').strip()
        if category:
            if category.isdigit():
                queryset = queryset.filter(category_id=int(category))
            else:
                queryset = queryset.filter(category__slug=category)

        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(restaurant__name__icontains=search)
            )

        available = self.request.query_params.get('available', '').strip().lower()
        if available in ('true', '1', 'yes'):
            queryset = queryset.filter(is_available=True)

        return queryset.order_by('category__name', 'name')
