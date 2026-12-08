from django.conf import settings
from django.db import models
from django.db.models import Q
from django.utils import timezone

class Pillar(models.Model):
    title = models.CharField(max_length=120); summary = models.CharField(max_length=200)
    body = models.TextField(blank=True, help_text="Separate paragraphs with a blank line")
    order = models.PositiveSmallIntegerField(default=0)
    class Meta: ordering = ["order"]
    def __str__(self): return self.title

class MediaItem(models.Model):
    KINDS = [("video", "Campaign video"), ("documentary", "Documentary"), ("speech", "Public address / speech"),
             ("interview", "Interview"), ("community", "Community engagement"), ("photo", "Photograph"),
             ("press", "Press release"), ("blog", "Blog")]
    title = models.CharField(max_length=160); kind = models.CharField(max_length=12, choices=KINDS, default="video")
    url = models.URLField(help_text="YouTube link, image link, or the page to open")
    thumb_url = models.URLField(blank=True); featured = models.BooleanField(default=False, help_text="Show on the home page")
    created = models.DateTimeField(default=timezone.now)
    class Meta: ordering = ["-created"]
    def __str__(self): return self.title

class NewsPost(models.Model):
    title = models.CharField(max_length=180); body = models.TextField(help_text="Separate paragraphs with a blank line")
    published = models.DateTimeField(default=timezone.now)
    class Meta: ordering = ["-published"]
    def __str__(self): return self.title

class Block(models.Model):
    title = models.CharField(max_length=160); body = models.TextField(blank=True, help_text="Separate paragraphs with a blank line")
    order = models.PositiveSmallIntegerField(default=0)
    class Meta: abstract = True; ordering = ["order", "id"]
    def __str__(self): return self.title
class StoryChapter(Block): pass
class PlanStep(Block): pass

class Donation(models.Model):
    STATUS = [("pending", "Pending"), ("paid", "Paid"), ("failed", "Failed")]
    phone = models.CharField(max_length=15); amount = models.PositiveIntegerField()
    status = models.CharField(max_length=10, choices=STATUS, default="pending")
    checkout_id = models.CharField(max_length=64, blank=True, db_index=True)
    receipt = models.CharField(max_length=20, blank=True)
    created = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ["-created"]

class Volunteer(models.Model):
    ROLES = [("agent", "Campaign agent"), ("mobiliser", "Community mobiliser"), ("media", "Media volunteer"),
             ("research", "Research and policy volunteer"), ("event", "Event volunteer")]
    name = models.CharField(max_length=120); phone = models.CharField(max_length=15)
    ward = models.CharField(max_length=80); role = models.CharField(max_length=12, choices=ROLES)
    consent = models.BooleanField(); created = models.DateTimeField(auto_now_add=True)
    class Meta: constraints = [models.CheckConstraint(condition=Q(consent=True), name="volunteer_consent")]
    def __str__(self): return self.name

class Feedback(models.Model):
    message = models.TextField(); contact = models.CharField(max_length=120, blank=True)
    created = models.DateTimeField(auto_now_add=True); handled = models.BooleanField(default=False)

# --- Private field-organisation data (admin only) ---
class Ward(models.Model):
    name = models.CharField(max_length=80, unique=True)
    def __str__(self): return self.name

class PollingStation(models.Model):
    ward = models.ForeignKey(Ward, on_delete=models.CASCADE); name = models.CharField(max_length=120)
    code = models.CharField(max_length=20, blank=True)
    def __str__(self): return f"{self.name} ({self.ward})"

class Village(models.Model):
    station = models.ForeignKey(PollingStation, on_delete=models.CASCADE); name = models.CharField(max_length=120)
    def __str__(self): return self.name

class Homestead(models.Model):
    village = models.ForeignKey(Village, on_delete=models.CASCADE); name = models.CharField(max_length=120)
    def __str__(self): return f"{self.name}, {self.village}"

class Supporter(models.Model):
    """Only people who opted in. Consent is mandatory and timestamped; no ID numbers are stored."""
    name = models.CharField(max_length=120); phone = models.CharField(max_length=15)
    station = models.ForeignKey(PollingStation, on_delete=models.PROTECT)
    village = models.ForeignKey(Village, null=True, blank=True, on_delete=models.SET_NULL)
    homestead = models.ForeignKey(Homestead, null=True, blank=True, on_delete=models.SET_NULL)
    year_of_birth = models.PositiveSmallIntegerField(null=True, blank=True)
    consent_given = models.BooleanField(default=False)
    consent_at = models.DateTimeField(null=True, blank=True)
    consent_source = models.CharField(max_length=40, blank=True, help_text="e.g. website, door-to-door form, rally")
    created = models.DateTimeField(auto_now_add=True)
    class Meta: constraints = [models.CheckConstraint(condition=Q(consent_given=True), name="supporter_consent")]
    def save(self, *a, **k):
        if self.consent_given and not self.consent_at: self.consent_at = timezone.now()
        super().save(*a, **k)
    def __str__(self): return self.name

class AdminPasswordStatus(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="admin_password_status")
    must_change_password = models.BooleanField(default=False)
