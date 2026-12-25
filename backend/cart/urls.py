from django.urls import path
from .views import CartAddItemView, CartClearView, CartDetailView, CartItemUpdateDeleteView

urlpatterns = [
    path('cart/', CartDetailView.as_view(), name='cart-detail'),
    path('cart/add/', CartAddItemView.as_view(), name='cart-add'),
    path('cart/items/<int:pk>/', CartItemUpdateDeleteView.as_view(), name='cart-item-update-delete'),
    path('cart/clear/', CartClearView.as_view(), name='cart-clear'),
]
