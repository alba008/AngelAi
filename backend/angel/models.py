# angel/models.py (or wherever MessageModel lives)
from django.conf import settings
from django.db import models

class MessageModel(models.Model):
    user = models.ForeignKey(                   # ⬅️ NEW
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="messages",
        null=True, blank=True,                  # keep nullable to preserve old rows
        db_index=True,
    )
    number = models.CharField(max_length=10, blank=True, null=True)
    mirror_hour = models.CharField(max_length=10, blank=True, null=True)
    mood = models.CharField(max_length=50, blank=True, null=True)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        indexes = [models.Index(fields=("created_at",))]

    def __str__(self):
        label = self.number or self.mirror_hour or "Message"
        return f"{label} ({self.mood or 'neutral'})"
