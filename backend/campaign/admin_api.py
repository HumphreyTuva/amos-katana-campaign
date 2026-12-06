"""Private JSON API used by the React admin at /manage. Staff accounts only; token auth."""
from django.contrib.auth import authenticate
from rest_framework import routers, serializers, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from .models import *
from .serializers import PhoneMixin

class LoginThrottle(AnonRateThrottle):
    rate = "8/min"; scope = "login"

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def login(request):
    u = authenticate(username=request.data.get("username", ""), password=request.data.get("password", ""))
    if not u or not u.is_staff:
        return Response({"detail": "Wrong username or password."}, status=400)
    t, _ = Token.objects.get_or_create(user=u)
    return Response({"token": t.key, "name": u.get_username()})

@api_view(["POST"])
@permission_classes([IsAdminUser])
def logout(request):
    Token.objects.filter(user=request.user).delete()
    return Response(status=204)

def _ser(model, extra=None, ro=()):
    meta = type("Meta", (), {"model": model, "fields": "__all__", "read_only_fields": list(ro)})
    return type(model.__name__ + "S", (serializers.ModelSerializer,), {"Meta": meta, **(extra or {})})

def _name(src): return serializers.CharField(source=src, read_only=True, default="")

class SupporterS(PhoneMixin, serializers.ModelSerializer):
    ward = _name("station.ward.name"); station_name = _name("station.name")
    village_name = _name("village.name"); homestead_name = _name("homestead.name")
    class Meta:
        model = Supporter; fields = "__all__"; read_only_fields = ["consent_at", "created"]
    def validate_year_of_birth(self, v):
        from django.utils import timezone
        if v is not None and not (1900 <= v <= timezone.now().year - 18):
            raise serializers.ValidationError("Enter a valid year of birth (voters must be 18 or older).")
        return v
    def validate_consent_given(self, v):
        if not v: raise serializers.ValidationError("Consent is required to record a supporter.")
        return v

def _view(model, ser, methods=None, order="-id"):
    attrs = {"queryset": model.objects.all().order_by(order), "serializer_class": ser,
             "permission_classes": [IsAdminUser], "pagination_class": None}
    if methods: attrs["http_method_names"] = methods + ["head", "options"]
    return type(model.__name__ + "V", (viewsets.ModelViewSet,), attrs)

router = routers.SimpleRouter()
router.register("supporters", _view(Supporter, SupporterS))
router.register("wards", _view(Ward, _ser(Ward), order="name"))
router.register("stations", _view(PollingStation, _ser(PollingStation, {"ward_name": _name("ward.name")}), order="name"))
router.register("villages", _view(Village, _ser(Village, {"station_name": _name("station.name")}), order="name"))
router.register("homesteads", _view(Homestead, _ser(Homestead, {"village_name": _name("village.name")}), order="name"))
router.register("volunteers", _view(Volunteer, _ser(Volunteer), ["get", "delete"]))
router.register("donations", _view(Donation, _ser(Donation), ["get"]))
router.register("feedback", _view(Feedback, _ser(Feedback, ro=["message", "contact", "created"]), ["get", "patch", "delete"]))
router.register("pillars", _view(Pillar, _ser(Pillar), order="order"))
router.register("media", _view(MediaItem, _ser(MediaItem), order="-created"))
router.register("news", _view(NewsPost, _ser(NewsPost), order="-published"))
router.register("story", _view(StoryChapter, _ser(StoryChapter), order="order"))
router.register("plan", _view(PlanStep, _ser(PlanStep), order="order"))
