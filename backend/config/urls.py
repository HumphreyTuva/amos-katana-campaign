from django.contrib import admin
from django.urls import path, include
urlpatterns = [path("manage-campaign/", admin.site.urls), path("api/", include("campaign.urls"))]
