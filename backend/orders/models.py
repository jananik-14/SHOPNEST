import uuid
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone
from products.models import Product
from restaurants.models import FoodItem


def generate_order_id():
    date_part = timezone.now().strftime('%Y%m%d')
    rand_part = uuid.uuid4().hex[:6].upper()
    return f'ORD-{date_part}-{rand_part}'


class Order(models.Model):
    """Customer order supporting both products and restaurant food items."""

    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Confirmed', 'Confirmed'),
        ('Processing', 'Processing'),
        ('Out for Delivery', 'Out for Delivery'),
        ('Delivered', 'Delivered'),
        ('Cancelled', 'Cancelled'),
    )

    order_id = models.CharField(max_length=30, unique=True, default=generate_order_id, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders'
    )
    customer_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20)
    delivery_address = models.TextField()
    city = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    order_notes = models.TextField(blank=True, default='')
    payment_method = models.CharField(max_length=50, default='Cash on Delivery')
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    delivery_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'orders'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.order_id} ({self.user.email}) - {self.status}'


class OrderItem(models.Model):
    """Individual line item snapshot within an Order."""

    ITEM_TYPE_CHOICES = (
        ('product', 'Product'),
        ('food', 'Food Item'),
    )

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='sold_order_items',
    )
    restaurant = models.ForeignKey(
        'restaurants.Restaurant',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='order_items',
    )
    item_type = models.CharField(max_length=10, choices=ITEM_TYPE_CHOICES)
    product = models.ForeignKey(
        Product, on_delete=models.SET_NULL, null=True, blank=True, related_name='order_items'
    )
    food_item = models.ForeignKey(
        FoodItem, on_delete=models.SET_NULL, null=True, blank=True, related_name='order_items'
    )
    item_name = models.CharField(max_length=200)
    item_image = models.CharField(max_length=500, blank=True, default='')
    restaurant_name = models.CharField(max_length=150, blank=True, default='')
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    item_status = models.CharField(
        max_length=30,
        choices=Order.STATUS_CHOICES,
        default='Pending',
    )

    class Meta:
        db_table = 'order_items'

    def __str__(self):
        return f'{self.item_name} x {self.quantity} ({self.order.order_id})'


class Review(models.Model):
    """Verified customer rating and review tied to a delivered OrderItem."""

    ITEM_TYPE_CHOICES = (
        ('product', 'Product'),
        ('food', 'Food Item'),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews'
    )
    order_item = models.OneToOneField(
        OrderItem, on_delete=models.CASCADE, related_name='review'
    )
    item_type = models.CharField(max_length=10, choices=ITEM_TYPE_CHOICES)
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, null=True, blank=True, related_name='reviews'
    )
    food_item = models.ForeignKey(
        FoodItem, on_delete=models.CASCADE, null=True, blank=True, related_name='reviews'
    )
    restaurant = models.ForeignKey(
        'restaurants.Restaurant',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='reviews',
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reviews'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.email} rated {self.order_item.item_name} ({self.rating}/5)'
