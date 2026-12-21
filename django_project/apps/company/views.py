from django.shortcuts import render
from apps.services.models import Service
from apps.projects.models import Project
from apps.clients.models import ClientCompany
from apps.documents.models import GovernmentDocument
from .models import HomepageSection, ProprietorProfile


def home_view(request):
    sections = HomepageSection.objects.filter(is_visible=True)
    context = {
        "sections": sections,
        "services": Service.objects.filter(is_published=True),
        "featured_projects": Project.objects.filter(is_published=True, is_featured=True)[:3],
        "clients": ClientCompany.objects.filter(is_published=True),
        "documents": GovernmentDocument.objects.filter(is_public=True),
    }
    return render(request, "company/home.html", context)


def about_view(request):
    return render(request, "company/about.html")


def proprietor_view(request):
    proprietor = ProprietorProfile.objects.filter(is_published=True).first()
    return render(request, "company/proprietor.html", {"proprietor": proprietor})
