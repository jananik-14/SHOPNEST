from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from products.models import Product
from restaurants.models import FoodItem


class Cart(models.Model):
    """Shopping cart linked 1-to-1 with a registered user."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cart'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'carts'

    def __str__(self):
        return f'Cart ({self.user.email})'


class CartItem(models.Model):
    """Unified cart item supporting both retail products and restaurant food items."""

    ITEM_TYPE_CHOICES = (
        ('product', 'Product'),
        ('food', 'Food Item'),
    )

    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    item_type = models.CharField(max_length=10, choices=ITEM_TYPE_CHOICES)
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, null=True, blank=True, related_name='cart_items'
    )
    food_item = models.ForeignKey(
        FoodItem, on_delete=models.CASCADE, null=True, blank=True, related_name='cart_items'
    )
    quantity = models.PositiveIntegerField(default=1, validators=[MinValueValidator(1)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'cart_items'
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['cart', 'product'],
                condition=models.Q(product__isnull=False),
                name='unique_cart_product',
            ),
            models.UniqueConstraint(
                fields=['cart', 'food_item'],
                condition=models.Q(food_item__isnull=False),
                name='unique_cart_food_item',
            ),
        ]

    def clean(self):
        if self.item_type == 'product' and (not self.product or self.food_item):
            raise ValidationError('Product cart item must reference only a product.')
        if self.item_type == 'food' and (not self.food_item or self.product):
            raise ValidationError('Food cart item must reference only a food_item.')

    @property
    def unit_price(self):
        if self.item_type == 'product' and self.product:
            return self.product.price
        if self.item_type == 'food' and self.food_item:
            return self.food_item.price
        return 0

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        target = self.product.name if self.product else (self.food_item.name if self.food_item else 'Unknown')
        return f'{target} x {self.quantity}'
