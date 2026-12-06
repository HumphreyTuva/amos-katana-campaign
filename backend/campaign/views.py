from django.conf import settings
from django.db.models import Count, Sum
from rest_framework import generics
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.exceptions import APIException
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from . import mpesa
from .models import *
from .serializers import *

class FormThrottle(AnonRateThrottle): rate = "10/min"; scope = "form"

class PillarList(generics.ListAPIView):
    queryset = Pillar.objects.all(); serializer_class = PillarS; permission_classes = [AllowAny]; pagination_class = None
def _public(model, ser):
    return type(model.__name__ + "List", (generics.ListAPIView,), {"queryset": model.objects.all(), "serializer_class": ser,
                "permission_classes": [AllowAny], "pagination_class": None})
MediaList = _public(MediaItem, MediaS); NewsList = _public(NewsPost, NewsS)
StoryList = _public(StoryChapter, StoryS); PlanList = _public(PlanStep, PlanS)

class VolunteerCreate(generics.CreateAPIView):
    serializer_class = VolunteerS; permission_classes = [AllowAny]; throttle_classes = [FormThrottle]
class FeedbackCreate(generics.CreateAPIView):
    serializer_class = FeedbackS; permission_classes = [AllowAny]; throttle_classes = [FormThrottle]

class DonationCreate(generics.CreateAPIView):
    serializer_class = DonationS; permission_classes = [AllowAny]; throttle_classes = [FormThrottle]
    def perform_create(self, s):
        d = s.save()
        try:
            r = mpesa.stk_push(d.phone, d.amount, f"DON{d.id}")
            d.checkout_id = r["CheckoutRequestID"]; d.save(update_fields=["checkout_id"])
        except Exception:
            d.status = "failed"; d.save(update_fields=["status"])
            raise APIException("Could not start the M-Pesa payment. Please try again.")

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def mpesa_callback(request, token):
    if token != settings.MPESA_CALLBACK_TOKEN: return Response(status=404)
    cb = request.data.get("Body", {}).get("stkCallback", {})
    d = Donation.objects.filter(checkout_id=cb.get("CheckoutRequestID", "-")).first()
    if d:
        if cb.get("ResultCode") == 0:
            items = {i["Name"]: i.get("Value") for i in cb.get("CallbackMetadata", {}).get("Item", [])}
            d.status, d.receipt = "paid", str(items.get("MpesaReceiptNumber", ""))
        else: d.status = "failed"
        d.save()
    return Response({"ResultCode": 0, "ResultDesc": "Accepted"})

@api_view(["GET"])
@permission_classes([IsAdminUser])
def stats(request):
    return Response({
        "supporters": Supporter.objects.count(), "volunteers": Volunteer.objects.count(), "feedback_open": Feedback.objects.filter(handled=False).count(),
        "raised": Donation.objects.filter(status="paid").aggregate(t=Sum("amount"))["t"] or 0,
        "by_station": list(PollingStation.objects.annotate(n=Count("supporter")).values("ward__name", "name", "n")),
    })
