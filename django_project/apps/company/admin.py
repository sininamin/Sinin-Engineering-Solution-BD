from django.contrib import admin
from .models import CompanySettings, HomepageSection, ProprietorProfile


@admin.register(CompanySettings)
class CompanySettingsAdmin(admin.ModelAdmin):
    list_display = ("name", "office_address", "whatsapp_primary", "updated_at")


@admin.register(HomepageSection)
class HomepageSectionAdmin(admin.ModelAdmin):
    list_display = ("display_order", "label", "section_key", "is_visible")
    list_editable = ("display_order", "is_visible")


@admin.register(ProprietorProfile)
class ProprietorProfileAdmin(admin.ModelAdmin):
    list_display = ("full_name", "designation", "is_published")
