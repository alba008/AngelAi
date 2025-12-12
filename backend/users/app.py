# backend/users/apps.py
from django.apps import AppConfig

class UsersConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "users"     # MUST be exactly "users"
    label = "users"    # app label; matches AUTH_USER_MODEL prefix
