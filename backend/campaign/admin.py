import csv
from django.contrib import admin
from django.http import HttpResponse
from .models import *

def export_csv(modeladmin, request, qs):
    r = HttpResponse(content_type="text/csv"); r["Content-Disposition"] = "attachment; filename=export.csv"
    w = csv.writer(r); fields = [f.name for f in qs.model._meta.fields]; w.writerow(fields)
    for o in qs: w.writerow([getattr(o, f) for f in fields])
    return r
export_csv.short_description = "Export selected to CSV"

class VillageInline(admin.TabularInline): model = Village; extra = 1
class HomesteadInline(admin.TabularInline): model = Homestead; extra = 1

@admin.register(Ward)
class WardA(admin.ModelAdmin): search_fields = ["name"]
@admin.register(PollingStation)
class StationA(admin.ModelAdmin): list_display = ["name", "ward", "code"]; list_filter = ["ward"]; search_fields = ["name", "code"]; inlines = [VillageInline]
@admin.register(Village)
class VillageA(admin.ModelAdmin): list_display = ["name", "station"]; list_filter = ["station__ward"]; search_fields = ["name"]; inlines = [HomesteadInline]
@admin.register(Supporter)
class SupporterA(admin.ModelAdmin):
    list_display = ["name", "phone", "station", "village", "consent_at"]; list_filter = ["station__ward", "station"]
    search_fields = ["name", "phone"]; autocomplete_fields = []; actions = [export_csv]
@admin.register(Volunteer)
class VolunteerA(admin.ModelAdmin): list_display = ["name", "phone", "ward", "role", "created"]; list_filter = ["role", "ward"]; actions = [export_csv]
@admin.register(Donation)
class DonationA(admin.ModelAdmin): list_display = ["phone", "amount", "status", "receipt", "created"]; list_filter = ["status"]; readonly_fields = [f.name for f in Donation._meta.fields]; actions = [export_csv]
@admin.register(Feedback)
class FeedbackA(admin.ModelAdmin): list_display = ["message", "contact", "handled", "created"]; list_filter = ["handled"]
admin.site.register([Pillar, MediaItem, NewsPost, StoryChapter, PlanStep])
