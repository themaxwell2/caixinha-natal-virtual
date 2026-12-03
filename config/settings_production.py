"""Configurações de produção; exigem variáveis explícitas e HTTPS."""

import os

from django.core.exceptions import ImproperlyConfigured

from . import settings as configuracoes_base
from .settings import *  # noqa: F403


DEBUG = False

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "").strip()
if (
    len(SECRET_KEY) < 50
    or SECRET_KEY.startswith("django-insecure-")
):
    raise ImproperlyConfigured(
        "Defina DJANGO_SECRET_KEY com uma chave aleatória de pelo menos 50 caracteres."
    )

ALLOWED_HOSTS = configuracoes_base._lista_de_ambiente("DJANGO_ALLOWED_HOSTS")
if not ALLOWED_HOSTS or "*" in ALLOWED_HOSTS:
    raise ImproperlyConfigured(
        "Defina DJANGO_ALLOWED_HOSTS com os domínios exatos, sem curingas."
    )

CSRF_TRUSTED_ORIGINS = configuracoes_base._lista_de_ambiente(
    "DJANGO_CSRF_TRUSTED_ORIGINS"
)
if any(not origem.startswith("https://") for origem in CSRF_TRUSTED_ORIGINS):
    raise ImproperlyConfigured(
        "As origens em DJANGO_CSRF_TRUSTED_ORIGINS devem começar com https://."
    )

SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = int(os.environ.get("DJANGO_SECURE_HSTS_SECONDS", "0"))
SECURE_HSTS_INCLUDE_SUBDOMAINS = configuracoes_base._variavel_booleana(
    "DJANGO_SECURE_HSTS_INCLUDE_SUBDOMAINS", False
)
SECURE_HSTS_PRELOAD = configuracoes_base._variavel_booleana(
    "DJANGO_SECURE_HSTS_PRELOAD", False
)

MAILERS = {
    "default": {
        "BACKEND": "django.core.mail.backends.smtp.EmailBackend",
        "OPTIONS": {
            "host": os.environ.get("DJANGO_EMAIL_HOST", ""),
            "port": int(os.environ.get("DJANGO_EMAIL_PORT", "587")),
            "username": os.environ.get("DJANGO_EMAIL_USERNAME", ""),
            "password": os.environ.get("DJANGO_EMAIL_PASSWORD", ""),
            "use_tls": configuracoes_base._variavel_booleana(
                "DJANGO_EMAIL_USE_TLS", True
            ),
            "use_ssl": configuracoes_base._variavel_booleana(
                "DJANGO_EMAIL_USE_SSL", False
            ),
            "timeout": int(os.environ.get("DJANGO_EMAIL_TIMEOUT", "10")),
        },
    },
}
