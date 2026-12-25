from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import FoodCategoryViewSet, FoodItemViewSet, RestaurantViewSet

router = DefaultRouter()
router.register(r'restaurants', RestaurantViewSet, basename='restaurants')
router.register(r'food-categories', FoodCategoryViewSet, basename='food-categories')
router.register(r'food-items', FoodItemViewSet, basename='food-items')

urlpatterns = [
    path('', include(router.urls)),
]
