from django.contrib import admin
from .models import MessageModel

@admin.register(MessageModel)
class MessageAdmin(admin.ModelAdmin):
    list_display = ("id", "number", "mirror_hour", "mood", "created_at")
    search_fields = ("number", "mirror_hour", "mood", "content")
    list_filter = ("mood", "created_at")
