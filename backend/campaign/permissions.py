from rest_framework.permissions import BasePermission

from .models import AdminPasswordStatus


class CanManageCampaign(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_staff
            and not AdminPasswordStatus.objects.filter(user=user, must_change_password=True).exists()
        )


class IsSuperuser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)
