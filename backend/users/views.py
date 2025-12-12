# users/views.py
from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.conf import settings

from .emailing import send_verification_email
from .tokens import e_mail_token_generator

from rest_framework import serializers  # for ChangePasswordSerializer below

User = get_user_model()

# ---- Serializers kept local for simplicity to avoid import issues ----
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "username", "display_name", "phone", "emailaddress_verified")
        read_only_fields = ("id", "email", "emailaddress_verified")

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    class Meta:
        model = User
        fields = ("email", "password", "username", "display_name", "phone")
    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect")
        return value
    def save(self, **kwargs):
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.save()
        return user

# ---- Views ----
class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["email"] = user.email
        token["username"] = getattr(user, "username", "") or ""
        return token
    def validate(self, attrs):
     attrs["username"] = attrs.get("email")
     data = super().validate(attrs)
    
     return data

class EmailTokenObtainPairView(TokenObtainPairView):
    permission_classes = (AllowAny,)
    serializer_class = EmailTokenObtainPairSerializer

class RegisterView(generics.CreateAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

class MeView(generics.RetrieveUpdateAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = UserSerializer
    def get_object(self):
        return self.request.user

class ChangePasswordView(APIView):
    permission_classes = (IsAuthenticated,)
    def post(self, request):
        s = ChangePasswordSerializer(data=request.data, context={"request": request})
        s.is_valid(raise_exception=True)
        s.save()
        return Response({"detail": "Password changed successfully."}, status=status.HTTP_200_OK)


class SendVerificationEmailView(APIView):
    permission_classes = (IsAuthenticated,)
    def post(self, request):
        user = request.user
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = e_mail_token_generator.make_token(user)
        front_base = getattr(settings, "FRONTEND_BASE_URL", None)
        if front_base:
            link = f"{front_base}/verify-email?uid={uid}&token={token}"
        else:
            api_base = getattr(settings, "SITE_BASE_URL", "http://localhost:8000")
            link = f"{api_base}/api/users/auth/verify/?uid={uid}&token={token}"
        send_verification_email(user.email, link)
        return Response({"detail": "Verification email sent."})


class VerifyEmailView(APIView):
    permission_classes = (AllowAny,)
    def get(self, request):
        uidb64 = request.query_params.get("uid")
        token = request.query_params.get("token")
        if not uidb64 or not token:
            return Response({"detail": "Missing parameters."}, status=400)
        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)
        except Exception:
            return Response({"detail": "Invalid link."}, status=400)
        if e_mail_token_generator.check_token(user, token):
            if hasattr(user, "emailaddress_verified") and not user.emailaddress_verified:
                user.emailaddress_verified = True
                user.save(update_fields=["emailaddress_verified"])
            return Response({"detail": "Email verified."})
        return Response({"detail": "Invalid or expired token."}, status=400)


class GoogleLoginView(APIView):
    permission_classes = (AllowAny,)
    def post(self, request):
        return Response({"detail": "Google login not yet configured."}, status=501)
    

   