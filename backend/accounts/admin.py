from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, UserAddress


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('email', 'full_name', 'phone', 'is_staff', 'is_active', 'created_at')
    search_fields = ('email', 'full_name', 'phone')
    ordering = ('-created_at',)


admin.site.register(UserAddress)
