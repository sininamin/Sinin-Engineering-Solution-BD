from django.urls import path
from django.http import JsonResponse


def status_view(request):
    return JsonResponse({"status": "ready", "scope": "drive.readonly"})


urlpatterns = [
    path("status/", status_view, name="gdrive_status"),
]
