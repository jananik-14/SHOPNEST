from django.urls import path
from .views import (
    WishlistAddView,
    WishlistListView,
    WishlistMoveToCartView,
    WishlistRemoveView,
)

urlpatterns = [
    path('wishlist/', WishlistListView.as_view(), name='wishlist-list'),
    path('wishlist/add/', WishlistAddView.as_view(), name='wishlist-add'),
    path('wishlist/remove/<int:product_id>/', WishlistRemoveView.as_view(), name='wishlist-remove'),
    path('wishlist/move-to-cart/<int:product_id>/', WishlistMoveToCartView.as_view(), name='wishlist-move-to-cart'),
]
