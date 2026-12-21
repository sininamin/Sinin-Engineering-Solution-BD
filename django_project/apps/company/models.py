from django.db import models


class CompanySettings(models.Model):
    name = models.CharField(max_length=140, default="Sinin Engineering Solution")
    tagline = models.CharField(max_length=200, default="Mechanical, Electrical & Industrial Engineering Works")
    logo = models.ImageField(upload_to="brand/", blank=True, null=True)
    primary_navy = models.CharField(max_length=7, default="#0B2540")
    primary_black = models.CharField(max_length=7, default="#0F1419")
    primary_orange = models.CharField(max_length=7, default="#EA580C")
    background_white = models.CharField(max_length=7, default="#FFFFFF")

    hero_title = models.CharField(max_length=160, default="Precision engineering for industrial reliability")
    hero_subtitle = models.TextField(blank=True)
    hero_image = models.ImageField(upload_to="hero/", blank=True, null=True)

    background = models.TextField(blank=True)
    mission = models.TextField(blank=True)
    vision = models.TextField(blank=True)
    history = models.TextField(blank=True)

    office_address = models.CharField(
        max_length=240, default="9/A, Toynbee Circular Road, Motijheel, Dhaka - 1000"
    )
    workshop_address = models.CharField(max_length=240, default="Gadabag, Keranigarj, Dhaka - 1310")
    whatsapp_primary = models.CharField(max_length=32, default="01815592256")
    whatsapp_secondary = models.CharField(max_length=32, default="01601556443")
    email_primary = models.EmailField(default="engineeringsolution29@gmail.com")
    email_secondary = models.EmailField(default="sininengineeringsolution78@gmail.com")
    facebook_url = models.URLField(default="https://www.facebook.com/profile.php?id=61559121127480")
    linkedin_url = models.URLField(
        default="https://www.linkedin.com/in/sininengineering-solution-29ab0b340",
        blank=True,
    )

    seo_title = models.CharField(max_length=140, blank=True)
    seo_description = models.TextField(max_length=320, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Company Settings"

    def __str__(self):
        return self.name


class HomepageSection(models.Model):
    section_key = models.CharField(max_length=40, unique=True)
    label = models.CharField(max_length=80)
    is_visible = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order"]

    def __str__(self):
        return f"{self.display_order}. {self.label}"


class ProprietorProfile(models.Model):
    full_name = models.CharField(max_length=140, blank=True)
    designation = models.CharField(max_length=120, default="Proprietor")
    photo = models.ImageField(upload_to="leadership/", blank=True, null=True)
    biography = models.TextField(blank=True)
    qualifications = models.TextField(blank=True, help_text="One qualification per line")
    message = models.TextField(blank=True)
    is_published = models.BooleanField(default=True)

    def __str__(self):
        return self.full_name or "Proprietor Profile"
