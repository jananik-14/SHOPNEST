from django.contrib import admin
from .models import FoodCategory, FoodItem, Restaurant

admin.site.register(Restaurant)
admin.site.register(FoodCategory)
admin.site.register(FoodItem)
