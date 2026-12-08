from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.authtoken.models import Token
from rest_framework.test import APIClient


class AdminAccountFlowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.superuser = get_user_model().objects.create_superuser(
            username="root-admin",
            email="root@example.test",
            password="Root-Password-483!",
        )
        self.superuser_token = Token.objects.create(user=self.superuser)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.superuser_token.key}")

    def test_created_admin_must_change_password_before_using_dashboard(self):
        response = self.client.post("/api/admin/users/", {
            "username": "field-admin",
            "default_password": "Temp-Katana-482!",
        }, format="json")
        self.assertEqual(response.status_code, 201)
        created = get_user_model().objects.get(username="field-admin")
        self.assertTrue(created.is_staff)
        self.assertFalse(created.is_superuser)

        self.client.credentials()
        response = self.client.post("/api/admin/login/", {
            "username": "field-admin",
            "password": "Temp-Katana-482!",
        }, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["must_change_password"])
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {response.data['token']}")
        self.assertEqual(self.client.get("/api/admin/stats/").status_code, 403)

        changed = self.client.post("/api/admin/password/", {
            "current_password": "Temp-Katana-482!",
            "new_password": "New-Katana-Password-396!",
            "confirm_password": "New-Katana-Password-396!",
        }, format="json")
        self.assertEqual(changed.status_code, 200)
        self.assertNotEqual(changed.data["token"], response.data["token"])
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {changed.data['token']}")
        session = self.client.get("/api/admin/session/")
        self.assertEqual(session.status_code, 200)
        self.assertFalse(session.data["must_change_password"])
        self.assertEqual(self.client.get("/api/admin/stats/").status_code, 200)

    def test_staff_user_cannot_create_admin_accounts(self):
        staff = get_user_model().objects.create_user(
            username="regular-staff",
            password="Regular-Password-381!",
            is_staff=True,
        )
        token = Token.objects.create(user=staff)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        response = self.client.post("/api/admin/users/", {
            "username": "another-admin",
            "default_password": "Temp-Katana-482!",
        }, format="json")
        self.assertEqual(response.status_code, 403)
