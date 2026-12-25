from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from cart.models import CartItem
from cart.views import get_or_create_user_cart
from products.models import Product
from .models import Wishlist
from .serializers import WishlistSerializer


class WishlistListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        items = Wishlist.objects.filter(user=request.user).select_related('product__category')
        return Response(WishlistSerializer(items, many=True, context={'request': request}).data)


class WishlistAddView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        product_id = request.data.get('product_id')
        if not product_id:
            return Response({'detail': 'product_id is required.'}, status=status.HTTP_400_BAD_REQUEST)
        product = get_object_or_404(Product, pk=product_id, is_active=True)
        wishlist_item, created = Wishlist.objects.get_or_create(user=request.user, product=product)
        return Response(
            {
                'message': 'Added to wishlist.' if created else 'Product is already in your wishlist.',
                'created': created,
                'item': WishlistSerializer(wishlist_item, context={'request': request}).data,
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class WishlistRemoveView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, product_id):
        deleted_count, _ = Wishlist.objects.filter(user=request.user, product_id=product_id).delete()
        if not deleted_count:
            return Response({'detail': 'Wishlist item not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'message': 'Removed from wishlist.'}, status=status.HTTP_200_OK)


class WishlistMoveToCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, product_id):
        wishlist_item = get_object_or_404(Wishlist, user=request.user, product_id=product_id)
        product = wishlist_item.product
        if not product.is_active or product.stock < 1:
            return Response({'detail': 'Product is currently out of stock.'}, status=status.HTTP_400_BAD_REQUEST)

        cart = get_or_create_user_cart(request.user)
        cart_item = CartItem.objects.filter(cart=cart, item_type='product', product=product).first()
        if cart_item:
            if cart_item.quantity + 1 > product.stock:
                return Response(
                    {'detail': f'Only {product.stock} unit(s) available in stock.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            cart_item.quantity += 1
            cart_item.save()
        else:
            CartItem.objects.create(cart=cart, item_type='product', product=product, quantity=1)

        wishlist_item.delete()
        return Response({'message': 'Moved to cart successfully.'}, status=status.HTTP_200_OK)
