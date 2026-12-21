from django.db import models


class ClientCompany(models.Model):
    name = models.CharField(max_length=160)
    logo = models.ImageField(upload_to="clients/", blank=True, null=True)
    work_description = models.TextField(blank=True)
    website_url = models.URLField(blank=True)
    related_projects = models.ManyToManyField("projects.Project", blank=True, related_name="client_records")
    display_order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "name"]
        verbose_name_plural = "Client Companies"

    def __str__(self):
        return self.name
