from django.db.models import Q
from rest_framework import permissions, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from .models import Product, ProductCategory
from .serializers import ProductCategorySerializer, ProductSerializer


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class IsSellerOrAdminOrReadOnly(permissions.BasePermission):
    """Allow public read, authenticated create, and owner/admin edit & delete."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_staff:
            return True
        return obj.seller_id == request.user.id


class ProductCategoryViewSet(viewsets.ModelViewSet):
    queryset = ProductCategory.objects.all().order_by('name')
    serializer_class = ProductCategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsSellerOrAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)

    def get_queryset(self):
        queryset = Product.objects.select_related('category', 'seller').all()
        mine = self.request.query_params.get('mine', '').strip().lower()
        is_admin = bool(self.request.user and self.request.user.is_authenticated and self.request.user.is_staff)

        if mine in ('true', '1', 'yes') and self.request.user and self.request.user.is_authenticated:
            queryset = queryset.filter(seller=self.request.user)
        elif not is_admin:
            queryset = queryset.filter(is_active=True)

        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(category__name__icontains=search)
            )

        category = self.request.query_params.get('category', '').strip()
        if category:
            if category.isdigit():
                queryset = queryset.filter(category_id=int(category))
            else:
                queryset = queryset.filter(category__slug=category)

        min_price = self.request.query_params.get('min_price', '').strip()
        max_price = self.request.query_params.get('max_price', '').strip()
        if min_price:
            try:
                queryset = queryset.filter(price__gte=float(min_price))
            except ValueError:
                pass
        if max_price:
            try:
                queryset = queryset.filter(price__lte=float(max_price))
            except ValueError:
                pass

        featured = self.request.query_params.get('featured', '').strip().lower()
        if featured in ('true', '1', 'yes'):
            queryset = queryset.filter(is_featured=True)

        sort = self.request.query_params.get('sort', 'newest').strip()
        if sort == 'price_asc':
            queryset = queryset.order_by('price', '-created_at')
        elif sort == 'price_desc':
            queryset = queryset.order_by('-price', '-created_at')
        elif sort == 'rating':
            queryset = queryset.order_by('-rating', '-created_at')
        else:
            queryset = queryset.order_by('-created_at')

        return queryset
