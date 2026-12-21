from django.urls import path
from . import views

urlpatterns = [
    path("<int:pk>/public/", views.serve_public_redacted_pdf, name="document_public_pdf"),
]
