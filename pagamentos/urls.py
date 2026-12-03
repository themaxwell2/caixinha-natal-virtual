from django.urls import path

from .views import contribuir

app_name = "pagamentos"

urlpatterns = [
    path("<int:pessoa_id>/", contribuir, name="contribuir"),
]
