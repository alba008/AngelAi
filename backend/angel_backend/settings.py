from pathlib import Path
import os
from dotenv import load_dotenv
import dj_database_url
from datetime import timedelta


load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "dev-secret")
DEBUG = os.getenv("DJANGO_DEBUG", "False").lower() in {"1", "true", "yes"}

def csv_env(name: str, default: str = ""):
    raw = os.getenv(name, default)
    return [x.strip() for x in raw.split(",") if x.strip()]

# Avoid empty '' host entries from trailing commas
ALLOWED_HOSTS = csv_env("ALLOWED_HOSTS", "127.0.0.1,localhost,10.0.0.47")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # third-party
    "corsheaders",
    "strawberry.django",
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    # local
    "angel",
    "users",

]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",  # keep this near top
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "angel_backend.urls"

TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [],
    "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.debug",
        "django.template.context_processors.request",
        "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages",
    ],},
}]

WSGI_APPLICATION = "angel_backend.wsgi.application"
ASGI_APPLICATION = "angel_backend.asgi.application"

# ---- Database: prefer DATABASE_URL if present; else fallback to explicit dict
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
if DATABASE_URL:
    # e.g. postgres://user:pass@host:5432/dbname
    DATABASES = {"default": dj_database_url.parse(DATABASE_URL, conn_max_age=600)}
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": os.getenv("DB_NAME", "angel_ai"),
            "USER": os.getenv("DB_USER", "hang"),
            "PASSWORD": os.getenv("DB_PASSWORD", "Leokesho@1"),
            "HOST": os.getenv("DB_HOST", "localhost"),
            "PORT": os.getenv("DB_PORT", "5432"),
        }
    }

LANGUAGE_CODE = "en-us"
TIME_ZONE = "America/Denver"
USE_I18N = True
USE_TZ = True


STATIC_URL = "static/"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ---- CORS / CSRF
# NOTE: env var must be CORS_ALLOWED_ORIGINS (plural)
CORS_ALLOWED_ORIGINS = [  "http://localhost:5174", "http://localhost:5173",
 ]

CORS_ALLOW_CREDENTIALS = True

# Required when frontend origin differs from backend origin
CSRF_TRUSTED_ORIGINS = ["http://localhost:5174", "http://localhost:5173",
]


# If you ever serve frontend on http and want cookies to work, keep default Samesite=Lax.
# If you move to cross-site cookies or HTTPS only, adjust:
# CSRF_COOKIE_SECURE = not DEBUG
# SESSION_COOKIE_SECURE = not DEBUG

AUTH_USER_MODEL = "users.User"


REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
}

from datetime import timedelta
SIMPLE_JWT = {
"ACCESS_TOKEN_LIFETIME": timedelta(minutes=30),
"REFRESH_TOKEN_LIFETIME": timedelta(days=7),
"AUTH_HEADER_TYPES": ("Bearer",),
"BLACKLIST_AFTER_ROTATION": True
}

# Optional: allow auth by email for Django's backend auth
AUTHENTICATION_BACKENDS = [
"django.contrib.auth.backends.ModelBackend",
]

EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
DEFAULT_FROM_EMAIL = "no-reply@angel.local"
# optional if you want to build absolute links without a frontend:
SITE_BASE_URL = "http://127.0.0.1:8000"
