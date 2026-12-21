from django.db import models


class Employee(models.Model):
    full_name = models.CharField(max_length=140)
    designation = models.CharField(max_length=140)
    department = models.CharField(max_length=100, blank=True)
    experience = models.CharField(max_length=80, blank=True)
    biography = models.TextField(blank=True)
    photo = models.ImageField(upload_to="employees/", blank=True, null=True)
    display_order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "full_name"]

    def __str__(self):
        return f"{self.full_name} — {self.designation}"
