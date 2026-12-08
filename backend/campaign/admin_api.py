"""Private JSON API used by the React admin at /manage. Staff accounts only; token auth."""
from django.contrib.auth import authenticate, get_user_model, password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import routers, serializers, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from .models import *
from .permissions import CanManageCampaign, IsSuperuser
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
    return Response({
        "token": t.key,
        "name": u.get_username(),
        "must_change_password": AdminPasswordStatus.objects.filter(user=u, must_change_password=True).exists(),
        "is_superuser": u.is_superuser,
    })

class AdminCreateS(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    default_password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_username(self, value):
        User = get_user_model()
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("An account with this username already exists.")
        return value

    def validate(self, attrs):
        User = get_user_model()
        try:
            password_validation.validate_password(attrs["default_password"], User(username=attrs["username"]))
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"default_password": exc.messages})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        user = get_user_model().objects.create_user(
            username=validated_data["username"],
            password=validated_data["default_password"],
            is_staff=True,
        )
        AdminPasswordStatus.objects.create(user=user, must_change_password=True)
        return user

class PasswordChangeS(serializers.Serializer):
    current_password = serializers.CharField(write_only=True, trim_whitespace=False)
    new_password = serializers.CharField(write_only=True, trim_whitespace=False)
    confirm_password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        user = self.context["request"].user
        if not user.check_password(attrs["current_password"]):
            raise serializers.ValidationError({"current_password": "The current password is incorrect."})
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "The passwords do not match."})
        if user.check_password(attrs["new_password"]):
            raise serializers.ValidationError({"new_password": "Choose a password different from your current password."})
        try:
            password_validation.validate_password(attrs["new_password"], user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"new_password": exc.messages})
        return attrs

@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_session(request):
    return Response({
        "must_change_password": AdminPasswordStatus.objects.filter(user=request.user, must_change_password=True).exists(),
        "is_superuser": request.user.is_superuser,
    })

@api_view(["POST"])
@permission_classes([IsAdminUser])
def change_password(request):
    serializer = PasswordChangeS(data=request.data, context={"request": request})
    serializer.is_valid(raise_exception=True)
    user = request.user
    with transaction.atomic():
        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])
        AdminPasswordStatus.objects.filter(user=user).update(must_change_password=False)
        Token.objects.filter(user=user).delete()
        token = Token.objects.create(user=user)
    return Response({"token": token.key})

@api_view(["GET", "POST"])
@permission_classes([IsSuperuser])
def manage_admins(request):
    User = get_user_model()
    if request.method == "GET":
        accounts = User.objects.filter(is_staff=True, is_superuser=False).order_by("username")
        return Response([{
            "username": user.get_username(),
            "must_change_password": AdminPasswordStatus.objects.filter(user=user, must_change_password=True).exists(),
        } for user in accounts])
    serializer = AdminCreateS(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response({"username": user.get_username(), "must_change_password": True}, status=201)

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
             "permission_classes": [CanManageCampaign], "pagination_class": None}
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
