from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.core.validators import FileExtensionValidator
from django.db import models

# Original certificates are stored outside web-accessible MEDIA_ROOT
private_storage = FileSystemStorage(location=settings.PRIVATE_MEDIA_ROOT)


class GovernmentDocument(models.Model):
    DOC_TYPES = [
        ("trade_license", "Trade License"),
        ("bin", "BIN Certificate"),
        ("tin", "TIN Certificate"),
        ("other", "Other"),
    ]

    doc_type = models.CharField(max_length=32, choices=DOC_TYPES)
    title = models.CharField(max_length=160)
    issuing_authority = models.CharField(max_length=180, blank=True)
    description = models.TextField(blank=True)
    original_pdf = models.FileField(
        storage=private_storage,
        upload_to="originals/",
        validators=[FileExtensionValidator(["pdf"])],
        blank=True,
        null=True,
        help_text="Original document — ALWAYS kept private (staff access only).",
    )
    redacted_pdf = models.FileField(
        storage=private_storage,
        upload_to="redacted/",
        validators=[FileExtensionValidator(["pdf"])],
        blank=True,
        null=True,
        help_text="Redacted copy served only when public viewing/downloading is enabled.",
    )
    is_public = models.BooleanField(default=True)
    allow_public_view = models.BooleanField(default=False)
    allow_public_download = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title
