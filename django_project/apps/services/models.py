from django.db import models


class Service(models.Model):
    title = models.CharField(max_length=140)
    summary = models.CharField(max_length=260)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="services/", blank=True, null=True)
    related_projects = models.ManyToManyField("projects.Project", blank=True, related_name="services")
    display_order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order"]

    def __str__(self):
        return self.title
