from django.db import models


class DriveConnection(models.Model):
    account_email = models.EmailField(unique=True)
    encrypted_refresh_token = models.TextField()
    connected_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.account_email


class DriveLinkedFile(models.Model):
    drive_file_id = models.CharField(max_length=180, unique=True)
    name = models.CharField(max_length=240)
    mime_type = models.CharField(max_length=140)
    web_view_link = models.URLField(blank=True)
    project = models.ForeignKey(
        "projects.Project", on_delete=models.SET_NULL, blank=True, null=True, related_name="drive_files"
    )
    is_published = models.BooleanField(default=False)
    last_refreshed_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name
