from .models import CompanySettings


def site_settings(request):
    return {"site": CompanySettings.objects.first()}
