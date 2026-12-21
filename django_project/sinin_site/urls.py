from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "Sinin Engineering Solution Admin"
admin.site.site_title = "Sinin Engineering Admin"
admin.site.index_title = "Website Management Dashboard"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("apps.company.urls")),
    path("services/", include("apps.services.urls")),
    path("projects/", include("apps.projects.urls")),
    path("companies/", include("apps.clients.urls")),
    path("employees/", include("apps.employees.urls")),
    path("documents/", include("apps.documents.urls")),
    path("contact/", include("apps.contact.urls")),
    path("gdrive/", include("apps.gdrive.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
