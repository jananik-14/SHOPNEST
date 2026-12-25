from django.urls import path
from .views import (
    AdminDashboardStatsView,
    AdminOrderListView,
    AdminOrderStatusUpdateView,
    AdminReviewListView,
    MyOrdersListView,
    OrderDetailView,
    PlaceOrderView,
    ReviewDetailView,
    ReviewListCreateView,
    SellerDashboardStatsView,
    SellerOrderStatusUpdateView,
    SellerOrdersView,
)

urlpatterns = [
    path('orders/place/', PlaceOrderView.as_view(), name='place-order'),
    path('orders/my-orders/', MyOrdersListView.as_view(), name='my-orders'),
    path('orders/<str:order_id>/', OrderDetailView.as_view(), name='order-detail'),
    path('reviews/', ReviewListCreateView.as_view(), name='reviews-list-create'),
    path('reviews/<int:pk>/', ReviewDetailView.as_view(), name='review-detail'),
    path('seller/dashboard/', SellerDashboardStatsView.as_view(), name='seller-dashboard'),
    path('seller/orders/', SellerOrdersView.as_view(), name='seller-orders'),
    path('seller/orders/<int:pk>/status/', SellerOrderStatusUpdateView.as_view(), name='seller-order-status'),
    path('admin/orders/', AdminOrderListView.as_view(), name='admin-orders'),
    path('admin/orders/<int:pk>/status/', AdminOrderStatusUpdateView.as_view(), name='admin-order-status'),
    path('admin/reviews/', AdminReviewListView.as_view(), name='admin-reviews'),
    path('admin/dashboard/', AdminDashboardStatsView.as_view(), name='admin-dashboard'),
]
