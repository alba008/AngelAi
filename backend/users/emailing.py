from django.conf import settings
from django.core.mail import send_mail

def send_verification_email(to_email: str, link: str):
    subject = "Verify your account"
    message = f"Welcome!\n\nClick to verify your email: {link}\n\nIf you didn’t request this, ignore this message."
    send_mail(subject, message, getattr(settings, "DEFAULT_FROM_EMAIL", "no-reply@angel.local"), [to_email])
