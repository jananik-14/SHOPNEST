from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from products.models import Product
from restaurants.models import FoodItem
from .models import Cart, CartItem
from .serializers import CartSerializer


def get_or_create_user_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart = get_or_create_user_cart(request.user)
        cart = Cart.objects.prefetch_related(
            'items__product__category',
            'items__food_item__restaurant',
            'items__food_item__category',
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={'request': request}).data)


class CartAddItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        item_type = request.data.get('item_type')
        quantity = request.data.get('quantity', 1)

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response({'detail': 'Quantity must be a valid integer.'}, status=status.HTTP_400_BAD_REQUEST)

        if quantity < 1:
            return Response({'detail': 'Quantity must be at least 1.'}, status=status.HTTP_400_BAD_REQUEST)

        cart = get_or_create_user_cart(request.user)

        if item_type == 'product':
            product_id = request.data.get('product_id')
            if not product_id:
                return Response({'detail': 'product_id is required.'}, status=status.HTTP_400_BAD_REQUEST)
            product = get_object_or_404(Product, pk=product_id, is_active=True)
            if product.stock < 1:
                return Response({'detail': 'This product is currently out of stock.'}, status=status.HTTP_400_BAD_REQUEST)

            cart_item = CartItem.objects.filter(cart=cart, item_type='product', product=product).first()
            new_qty = (cart_item.quantity + quantity) if cart_item else quantity
            if new_qty > product.stock:
                return Response(
                    {'detail': f'Only {product.stock} unit(s) available in stock.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if cart_item:
                cart_item.quantity = new_qty
                cart_item.save()
            else:
                CartItem.objects.create(cart=cart, item_type='product', product=product, quantity=quantity)

        elif item_type == 'food':
            food_item_id = request.data.get('food_item_id')
            if not food_item_id:
                return Response({'detail': 'food_item_id is required.'}, status=status.HTTP_400_BAD_REQUEST)
            food_item = get_object_or_404(FoodItem, pk=food_item_id)
            if not food_item.is_available or not food_item.restaurant.is_active:
                return Response({'detail': 'This food item is currently unavailable.'}, status=status.HTTP_400_BAD_REQUEST)

            cart_item = CartItem.objects.filter(cart=cart, item_type='food', food_item=food_item).first()
            if cart_item:
                cart_item.quantity += quantity
                cart_item.save()
            else:
                CartItem.objects.create(cart=cart, item_type='food', food_item=food_item, quantity=quantity)
        else:
            return Response(
                {'detail': 'item_type must be either "product" or "food".'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart = Cart.objects.prefetch_related(
            'items__product__category',
            'items__food_item__restaurant',
            'items__food_item__category',
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={'request': request}).data, status=status.HTTP_200_OK)


class CartItemUpdateDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        cart = get_or_create_user_cart(request.user)
        cart_item = get_object_or_404(CartItem, pk=pk, cart=cart)
        quantity = request.data.get('quantity')
        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response({'detail': 'Quantity must be a valid integer.'}, status=status.HTTP_400_BAD_REQUEST)

        if quantity < 1:
            cart_item.delete()
        else:
            if cart_item.item_type == 'product' and cart_item.product:
                if quantity > cart_item.product.stock:
                    return Response(
                        {'detail': f'Only {cart_item.product.stock} unit(s) available in stock.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
            cart_item.quantity = quantity
            cart_item.save()

        cart = Cart.objects.prefetch_related(
            'items__product__category',
            'items__food_item__restaurant',
            'items__food_item__category',
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={'request': request}).data)

    def delete(self, request, pk):
        cart = get_or_create_user_cart(request.user)
        cart_item = get_object_or_404(CartItem, pk=pk, cart=cart)
        cart_item.delete()
        cart = Cart.objects.prefetch_related(
            'items__product__category',
            'items__food_item__restaurant',
            'items__food_item__category',
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={'request': request}).data)


class CartClearView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        cart = get_or_create_user_cart(request.user)
        cart.items.all().delete()
        return Response(CartSerializer(cart, context={'request': request}).data)
