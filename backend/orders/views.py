from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Avg, Count, Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from cart.models import Cart
from products.models import Product
from restaurants.models import FoodItem, Restaurant
from shopnest_backend.utils import resolve_image_url
from .models import Order, OrderItem, Review
from .serializers import OrderItemSerializer, OrderSerializer, PlaceOrderSerializer, ReviewSerializer

User = get_user_model()

STATUS_PRIORITY = {
    'Pending': 1,
    'Confirmed': 2,
    'Processing': 3,
    'Out for Delivery': 4,
    'Delivered': 5,
    'Cancelled': 6,
}


def recalculate_order_status(order):
    statuses = list(order.items.values_list('item_status', flat=True))
    if not statuses:
        return order.status
    unique_statuses = set(statuses)
    if len(unique_statuses) == 1:
        new_status = statuses[0]
    else:
        active_statuses = [s for s in statuses if s not in ('Cancelled', 'Delivered')]
        if active_statuses:
            new_status = min(active_statuses, key=lambda s: STATUS_PRIORITY.get(s, 1))
        elif 'Delivered' in unique_statuses:
            new_status = 'Delivered'
        else:
            new_status = 'Cancelled'
    if order.status != new_status:
        order.status = new_status
        order.save(update_fields=['status', 'updated_at'])
    return new_status


class PlaceOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = PlaceOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        cart = Cart.objects.filter(user=request.user).first()
        if not cart or not cart.items.exists():
            return Response({'detail': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        cart_items = list(cart.items.select_related('product', 'food_item', 'food_item__restaurant'))

        subtotal = Decimal('0.00')
        prepared_items = []

        for ci in cart_items:
            if ci.item_type == 'product':
                if not ci.product:
                    return Response({'detail': 'Invalid product in cart.'}, status=status.HTTP_400_BAD_REQUEST)
                product = Product.objects.select_for_update().get(pk=ci.product_id)
                if not product.is_active:
                    return Response(
                        {'detail': f'{product.name} is no longer available.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if product.stock < ci.quantity:
                    return Response(
                        {'detail': f'Insufficient stock for {product.name}. Available: {product.stock}.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                unit_price = product.price
                line_total = unit_price * ci.quantity
                subtotal += line_total
                prepared_items.append({
                    'seller': product.seller,
                    'restaurant': None,
                    'item_type': 'product',
                    'product': product,
                    'food_item': None,
                    'item_name': product.name,
                    'item_image': resolve_image_url(product, request),
                    'restaurant_name': '',
                    'unit_price': unit_price,
                    'quantity': ci.quantity,
                    'total_price': line_total,
                    'item_status': 'Pending',
                })
                product.stock -= ci.quantity
                product.save(update_fields=['stock', 'updated_at'])

            elif ci.item_type == 'food':
                if not ci.food_item:
                    return Response({'detail': 'Invalid food item in cart.'}, status=status.HTTP_400_BAD_REQUEST)
                food_item = FoodItem.objects.select_related('restaurant', 'restaurant__owner').get(pk=ci.food_item_id)
                if not food_item.is_available or not food_item.restaurant.is_active:
                    return Response(
                        {'detail': f'{food_item.name} is currently unavailable.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                unit_price = food_item.price
                line_total = unit_price * ci.quantity
                subtotal += line_total
                prepared_items.append({
                    'seller': food_item.restaurant.owner,
                    'restaurant': food_item.restaurant,
                    'item_type': 'food',
                    'product': None,
                    'food_item': food_item,
                    'item_name': food_item.name,
                    'item_image': resolve_image_url(food_item, request),
                    'restaurant_name': food_item.restaurant.name,
                    'unit_price': unit_price,
                    'quantity': ci.quantity,
                    'total_price': line_total,
                    'item_status': 'Pending',
                })

        delivery_charge = Decimal('0.00') if subtotal >= Decimal('499.00') else Decimal('40.00')
        total_amount = subtotal + delivery_charge

        order = Order.objects.create(
            user=request.user,
            customer_name=data['customer_name'],
            phone=data['phone'],
            delivery_address=data['delivery_address'],
            city=data['city'],
            postal_code=data['postal_code'],
            order_notes=data.get('order_notes', ''),
            payment_method=data.get('payment_method', 'Cash on Delivery'),
            subtotal=subtotal,
            delivery_charge=delivery_charge,
            total_amount=total_amount,
            status='Pending',
        )

        OrderItem.objects.bulk_create([
            OrderItem(order=order, **item) for item in prepared_items
        ])

        cart.items.all().delete()

        order = Order.objects.prefetch_related('items').get(pk=order.pk)
        return Response(
            {
                'message': 'Order placed successfully.',
                'order': OrderSerializer(order, context={'request': request}).data,
            },
            status=status.HTTP_201_CREATED,
        )


class MyOrdersListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related('items__review')
            .order_by('-created_at')
        )


class OrderDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, order_id):
        order = get_object_or_404(Order.objects.prefetch_related('items__review'), order_id=order_id)
        if order.user != request.user and not request.user.is_staff:
            return Response({'detail': 'You do not have permission to view this order.'}, status=status.HTTP_403_FORBIDDEN)
        return Response(OrderSerializer(order, context={'request': request}).data)


class SellerDashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        my_products_count = Product.objects.filter(seller=user).count()
        my_restaurants_count = Restaurant.objects.filter(owner=user).count()
        my_food_items_count = FoodItem.objects.filter(restaurant__owner=user).count()

        seller_items = OrderItem.objects.filter(
            Q(seller=user) | Q(restaurant__owner=user) | Q(product__seller=user)
        )
        my_orders_count = seller_items.values('order_id').distinct().count()
        revenue_agg = seller_items.exclude(item_status='Cancelled').aggregate(total=Sum('total_price'))
        my_revenue = revenue_agg['total'] or Decimal('0.00')

        return Response({
            'my_products_count': my_products_count,
            'my_restaurants_count': my_restaurants_count,
            'my_food_items_count': my_food_items_count,
            'my_orders_count': my_orders_count,
            'my_revenue': f'{my_revenue:.2f}',
        })


class SellerOrdersView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        item_type = request.query_params.get('type', '').strip()
        status_filter = request.query_params.get('status', '').strip()

        seller_items_qs = (
            OrderItem.objects.select_related('order', 'restaurant', 'product', 'seller')
            .filter(Q(seller=user) | Q(restaurant__owner=user) | Q(product__seller=user))
            .order_by('-order__created_at', 'id')
        )
        if item_type in ('product', 'food'):
            seller_items_qs = seller_items_qs.filter(item_type=item_type)
        if status_filter:
            seller_items_qs = seller_items_qs.filter(item_status=status_filter)

        grouped = {}
        for item in seller_items_qs:
            o = item.order
            if o.id not in grouped:
                grouped[o.id] = {
                    'id': o.id,
                    'order_id': o.order_id,
                    'customer_name': o.customer_name,
                    'phone': o.phone,
                    'delivery_address': o.delivery_address,
                    'city': o.city,
                    'postal_code': o.postal_code,
                    'order_notes': o.order_notes,
                    'payment_method': o.payment_method,
                    'created_at': o.created_at,
                    'order_status': o.status,
                    'seller_subtotal': Decimal('0.00'),
                    'items': [],
                }
            grouped[o.id]['items'].append(OrderItemSerializer(item).data)
            grouped[o.id]['seller_subtotal'] += item.total_price

        result = []
        for entry in grouped.values():
            statuses = [it['item_status'] for it in entry['items']]
            entry['seller_status'] = statuses[0] if len(set(statuses)) == 1 else statuses[0]
            entry['seller_subtotal'] = f'{entry["seller_subtotal"]:.2f}'
            result.append(entry)

        return Response(result)


class SellerOrderStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        user = request.user
        order = get_object_or_404(Order, pk=pk)
        new_status = request.data.get('status')
        valid_statuses = dict(Order.STATUS_CHOICES).keys()
        if new_status not in valid_statuses:
            return Response(
                {'detail': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        seller_items = OrderItem.objects.filter(order=order).filter(
            Q(seller=user) | Q(restaurant__owner=user) | Q(product__seller=user)
        )
        item_type = request.data.get('item_type')
        if item_type in ('product', 'food'):
            seller_items = seller_items.filter(item_type=item_type)

        if not seller_items.exists():
            return Response(
                {'detail': 'You do not have permission to update this order.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        seller_items.update(item_status=new_status)
        overall_status = recalculate_order_status(order)

        return Response({
            'message': f'Your order items updated to {new_status}.',
            'seller_status': new_status,
            'order_status': overall_status,
        })


class AdminOrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = OrderSerializer

    def get_queryset(self):
        queryset = Order.objects.select_related('user').prefetch_related('items').all()
        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(order_id__icontains=search)
                | Q(customer_name__icontains=search)
                | Q(user__email__icontains=search)
                | Q(phone__icontains=search)
            )
        status_filter = self.request.query_params.get('status', '').strip()
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        return queryset.order_by('-created_at')


class AdminOrderStatusUpdateView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        new_status = request.data.get('status')
        valid_statuses = dict(Order.STATUS_CHOICES).keys()
        if new_status not in valid_statuses:
            return Response(
                {'detail': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = new_status
        order.save(update_fields=['status', 'updated_at'])
        order.items.update(item_status=new_status)
        order = Order.objects.prefetch_related('items').get(pk=order.pk)
        return Response(OrderSerializer(order, context={'request': request}).data)


class AdminDashboardStatsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        total_users = User.objects.count()
        total_products = Product.objects.count()
        total_restaurants = Restaurant.objects.count()
        total_food_items = FoodItem.objects.count()
        total_orders = Order.objects.count()
        revenue_agg = Order.objects.exclude(status='Cancelled').aggregate(total=Sum('total_amount'))
        total_revenue = revenue_agg['total'] or Decimal('0.00')

        status_counts_qs = Order.objects.values('status').annotate(count=Count('id'))
        orders_by_status = {row['status']: row['count'] for row in status_counts_qs}

        recent_orders = Order.objects.select_related('user').prefetch_related('items').order_by('-created_at')[:5]

        return Response({
            'total_users': total_users,
            'total_products': total_products,
            'total_restaurants': total_restaurants,
            'total_food_items': total_food_items,
            'total_orders': total_orders,
            'total_revenue': f'{total_revenue:.2f}',
            'orders_by_status': orders_by_status,
            'recent_orders': OrderSerializer(recent_orders, many=True, context={'request': request}).data,
        })


def sync_target_rating(product=None, restaurant=None):
    """Recalculate stored Product/Restaurant rating from actual Review rows."""
    if product:
        avg = product.reviews.aggregate(avg=Avg('rating'))['avg']
        if avg is not None:
            product.rating = round(float(avg), 2)
            product.save(update_fields=['rating', 'updated_at'])
    if restaurant:
        avg = restaurant.reviews.aggregate(avg=Avg('rating'))['avg']
        if avg is not None:
            restaurant.rating = round(float(avg), 2)
            restaurant.save(update_fields=['rating', 'updated_at'])


class ReviewListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get(self, request):
        qs = Review.objects.select_related('user', 'order_item__order', 'restaurant').all()
        product_id = request.query_params.get('product', '').strip()
        restaurant_id = request.query_params.get('restaurant', '').strip()
        food_item_id = request.query_params.get('food_item', '').strip()

        if product_id.isdigit():
            qs = qs.filter(product_id=int(product_id))
        if restaurant_id.isdigit():
            qs = qs.filter(restaurant_id=int(restaurant_id))
        if food_item_id.isdigit():
            qs = qs.filter(food_item_id=int(food_item_id))

        return Response(ReviewSerializer(qs, many=True).data)

    def post(self, request):
        order_item_id = request.data.get('order_item_id')
        rating = request.data.get('rating')
        comment = (request.data.get('comment') or '').strip()

        if not order_item_id:
            return Response({'detail': 'order_item_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            rating_val = int(rating)
        except (TypeError, ValueError):
            return Response({'detail': 'Rating must be an integer between 1 and 5.'}, status=status.HTTP_400_BAD_REQUEST)

        if rating_val < 1 or rating_val > 5:
            return Response({'detail': 'Rating must be between 1 and 5.'}, status=status.HTTP_400_BAD_REQUEST)

        order_item = get_object_or_404(
            OrderItem.objects.select_related('order', 'product', 'food_item__restaurant'),
            pk=order_item_id,
        )

        if order_item.order.user_id != request.user.id:
            return Response(
                {'detail': 'You can only review items from your own orders.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if order_item.item_status != 'Delivered' and order_item.order.status != 'Delivered':
            return Response(
                {'detail': 'Only delivered order items can be reviewed.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if Review.objects.filter(order_item=order_item).exists():
            return Response(
                {'detail': 'You have already reviewed this order item.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        restaurant = order_item.restaurant
        if order_item.item_type == 'food' and not restaurant and order_item.food_item:
            restaurant = order_item.food_item.restaurant

        review = Review.objects.create(
            user=request.user,
            order_item=order_item,
            item_type=order_item.item_type,
            product=order_item.product,
            food_item=order_item.food_item,
            restaurant=restaurant,
            rating=rating_val,
            comment=comment,
        )
        sync_target_rating(product=review.product, restaurant=review.restaurant)

        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class ReviewDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        review = get_object_or_404(Review.objects.select_related('product', 'restaurant'), pk=pk)
        if review.user_id != request.user.id and not request.user.is_staff:
            return Response(
                {'detail': 'You do not have permission to edit this review.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if 'rating' in request.data:
            try:
                rating_val = int(request.data.get('rating'))
            except (TypeError, ValueError):
                return Response({'detail': 'Rating must be an integer between 1 and 5.'}, status=status.HTTP_400_BAD_REQUEST)
            if rating_val < 1 or rating_val > 5:
                return Response({'detail': 'Rating must be between 1 and 5.'}, status=status.HTTP_400_BAD_REQUEST)
            review.rating = rating_val

        if 'comment' in request.data:
            review.comment = (request.data.get('comment') or '').strip()

        review.save()
        sync_target_rating(product=review.product, restaurant=review.restaurant)
        return Response(ReviewSerializer(review).data)

    def delete(self, request, pk):
        review = get_object_or_404(Review.objects.select_related('product', 'restaurant'), pk=pk)
        if review.user_id != request.user.id and not request.user.is_staff:
            return Response(
                {'detail': 'You do not have permission to delete this review.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        product = review.product
        restaurant = review.restaurant
        review.delete()
        sync_target_rating(product=product, restaurant=restaurant)
        return Response({'message': 'Review deleted.'}, status=status.HTTP_200_OK)


class AdminReviewListView(generics.ListAPIView):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = ReviewSerializer

    def get_queryset(self):
        qs = Review.objects.select_related('user', 'order_item__order', 'restaurant').all()
        search = self.request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(
                Q(user__full_name__icontains=search)
                | Q(user__email__icontains=search)
                | Q(order_item__item_name__icontains=search)
                | Q(comment__icontains=search)
            )
        item_type = self.request.query_params.get('item_type', '').strip()
        if item_type in ('product', 'food'):
            qs = qs.filter(item_type=item_type)
        return qs.order_by('-created_at')

