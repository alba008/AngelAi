# users/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    EmailTokenObtainPairView,
    MeView,
    ChangePasswordView,
    SendVerificationEmailView,
    VerifyEmailView,
    GoogleLoginView,
)

app_name = "users"

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/token/", EmailTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/send-verification/", SendVerificationEmailView.as_view(), name="send_verification"),
    path("auth/verify/", VerifyEmailView.as_view(), name="verify_email"),
    path("auth/google/", GoogleLoginView.as_view(), name="google_login"),
    path("me/", MeView.as_view(), name="me"),
    path("me/change-password/", ChangePasswordView.as_view(), name="change_password"),
]
