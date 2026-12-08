from django.urls import include, path
from . import views as v
from .admin_api import router, login, logout, admin_session, change_password, manage_admins
urlpatterns = [
    path("pillars/", v.PillarList.as_view()), path("media/", v.MediaList.as_view()), path("news/", v.NewsList.as_view()),
    path("story/", v.StoryList.as_view()), path("plan/", v.PlanList.as_view()),
    path("donations/", v.DonationCreate.as_view()), path("donations/status/", v.donation_status), path("volunteers/", v.VolunteerCreate.as_view()),
    path("feedback/", v.FeedbackCreate.as_view()),
    path("mpesa/callback/<str:token>/", v.mpesa_callback),
    path("admin/stats/", v.stats),
    path("admin/login/", login), path("admin/logout/", logout),
    path("admin/session/", admin_session), path("admin/password/", change_password),
    path("admin/users/", manage_admins),
    path("admin/", include(router.urls)),
]
