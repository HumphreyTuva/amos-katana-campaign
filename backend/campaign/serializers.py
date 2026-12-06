from rest_framework import serializers
from .models import *
from .mpesa import normalize_phone

class PillarS(serializers.ModelSerializer):
    class Meta: model = Pillar; fields = ["id", "title", "summary", "body"]
class MediaS(serializers.ModelSerializer):
    class Meta: model = MediaItem; fields = ["id", "title", "kind", "url", "thumb_url", "featured", "created"]
class NewsS(serializers.ModelSerializer):
    class Meta: model = NewsPost; fields = ["id", "title", "body", "published"]
class StoryS(serializers.ModelSerializer):
    class Meta: model = StoryChapter; fields = ["id", "title", "body"]
class PlanS(serializers.ModelSerializer):
    class Meta: model = PlanStep; fields = ["id", "title", "body"]

class PhoneMixin:
    def validate_phone(self, v):
        try: return normalize_phone(v)
        except ValueError as e: raise serializers.ValidationError(str(e))

from django.core import signing

class DonationS(PhoneMixin, serializers.ModelSerializer):
    token = serializers.SerializerMethodField()
    def get_token(self, obj): return signing.dumps(obj.id, salt="donation-status")
    amount = serializers.IntegerField(min_value=1, max_value=250000)  # KSh 1 is the M-Pesa minimum
    class Meta: model = Donation; fields = ["id", "phone", "amount", "status", "token"]; read_only_fields = ["id", "status", "token"]

class VolunteerS(PhoneMixin, serializers.ModelSerializer):
    class Meta: model = Volunteer; fields = ["name", "phone", "ward", "role", "consent"]
    def validate_consent(self, v):
        if not v: raise serializers.ValidationError("Consent is required to sign up.")
        return v

class FeedbackS(serializers.ModelSerializer):
    class Meta: model = Feedback; fields = ["message", "contact"]
