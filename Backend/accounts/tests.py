from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase, APIClient

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import (
    BlacklistedToken,
)


User = get_user_model()


class AuthenticationTests(APITestCase):

    # Initial test configuration
    def setUp(self):

        self.client = APIClient(enforce_csrf_checks=True)

        # Authentication endpoints
        self.register_url = reverse("register")
        self.login_url = reverse("login")
        self.profile_url = reverse("profile")
        self.refresh_url = reverse("token_refresh")
        self.logout_url = reverse("logout")
        self.csrf_url = reverse("csrf")

        # Existing test user
        self.password = "CareerTest@9281"

        self.user = User.objects.create_user(
            username="testdeveloper",
            email="developer@example.com",
            first_name="Test",
            last_name="Developer",
            password=self.password,
        )

        # Registration payload
        self.register_data = {
            "username": "newdeveloper",
            "email": "newdeveloper@example.com",
            "first_name": "New",
            "last_name": "Developer",
            "password": "NewAccount@9281",
            "confirm_password": "NewAccount@9281",
        }

        # Login payload
        self.login_data = {
            "email": self.user.email,
            "password": self.password,
        }


    # --------------------------------------------------
    # Helper methods
    # --------------------------------------------------

    def get_csrf_token(self):

        response = self.client.get(self.csrf_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        return response.json()["csrfToken"]


    def login_user(self):

        csrf_token = self.get_csrf_token()

        response = self.client.post(
            self.login_url,
            self.login_data,
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        return response


    def authenticate_user(self):

        refresh = RefreshToken.for_user(self.user)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}"
        )


    # --------------------------------------------------
    # CSRF token tests
    # --------------------------------------------------

    def test_csrf_token_generation(self):

        response = self.client.get(self.csrf_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn(
            "csrfToken",
            response.json()
        )

        self.assertTrue(
            response.json()["csrfToken"]
        )


    def test_csrf_token_cache_control(self):

        response = self.client.get(self.csrf_url)

        self.assertEqual(
            response["Cache-Control"],
            "no-store"
        )


    def test_csrf_endpoint_rejects_post(self):

        response = self.client.post(
            self.csrf_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=self.get_csrf_token(),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED
        )


    # --------------------------------------------------
    # Registration tests
    # --------------------------------------------------

    def test_successful_registration(self):

        response = self.client.post(
            self.register_url,
            self.register_data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            User.objects.filter(
                email=self.register_data["email"]
            ).exists()
        )


    def test_registration_password_hashing(self):

        response = self.client.post(
            self.register_url,
            self.register_data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        user = User.objects.get(
            email=self.register_data["email"]
        )

        self.assertNotEqual(
            user.password,
            self.register_data["password"]
        )

        self.assertTrue(
            user.check_password(
                self.register_data["password"]
            )
        )


    def test_registration_password_not_exposed(self):

        response = self.client.post(
            self.register_url,
            self.register_data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertNotIn(
            "password",
            response.data
        )

        self.assertNotIn(
            "confirm_password",
            response.data
        )


    def test_duplicate_email_registration(self):

        data = self.register_data.copy()

        data["email"] = self.user.email

        response = self.client.post(
            self.register_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "email",
            response.data
        )


    def test_duplicate_username_registration(self):

        data = self.register_data.copy()

        data["username"] = self.user.username

        response = self.client.post(
            self.register_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "username",
            response.data
        )


    def test_registration_password_mismatch(self):

        data = self.register_data.copy()

        data["confirm_password"] = "DifferentPassword@123"

        response = self.client.post(
            self.register_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "confirm_password",
            response.data
        )


    def test_registration_weak_password(self):

        data = self.register_data.copy()

        data["password"] = "123"
        data["confirm_password"] = "123"

        response = self.client.post(
            self.register_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )


    def test_registration_invalid_email(self):

        data = self.register_data.copy()

        data["email"] = "invalid-email"

        response = self.client.post(
            self.register_url,
            data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn(
            "email",
            response.data
        )


    def test_registration_missing_fields(self):

        response = self.client.post(
            self.register_url,
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)
        self.assertIn("username", response.data)
        self.assertIn("password", response.data)


    # --------------------------------------------------
    # Login tests
    # --------------------------------------------------

    def test_successful_login(self):

        response = self.login_user()

        self.assertIn("access", response.data)

        self.assertIn("user", response.data)

        self.assertEqual(
            response.data["user"]["email"],
            self.user.email
        )

        self.assertEqual(
            response.data["message"],
            "Login successful"
        )


    def test_login_invalid_password(self):

        csrf_token = self.get_csrf_token()

        data = self.login_data.copy()

        data["password"] = "WrongPassword@456"

        response = self.client.post(
            self.login_url,
            data,
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("detail", response.data)

        self.assertNotIn("access", response.data)


    def test_login_nonexistent_user(self):

        csrf_token = self.get_csrf_token()

        response = self.client.post(
            self.login_url,
            {
                "email": "unknown@example.com",
                "password": "UnknownPassword@123",
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("detail", response.data)


    def test_login_without_csrf_token(self):

        response = self.client.post(
            self.login_url,
            self.login_data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )


    def test_login_refresh_token_cookie(self):

        response = self.login_user()

        self.assertIn(
            "refresh_token",
            response.cookies
        )

        cookie = response.cookies["refresh_token"]

        self.assertTrue(cookie.value)

        self.assertTrue(cookie["httponly"])

        self.assertEqual(
            cookie["path"],
            "/api/auth/"
        )


    def test_refresh_token_not_exposed_in_login_body(self):

        response = self.login_user()

        self.assertNotIn(
            "refresh",
            response.data
        )

        self.assertNotIn(
            "refresh_token",
            response.data
        )


    def test_login_cache_control(self):

        response = self.login_user()

        self.assertEqual(
            response["Cache-Control"],
            "no-store"
        )


    # --------------------------------------------------
    # User profile tests
    # --------------------------------------------------

    def test_authenticated_profile_access(self):

        self.authenticate_user()

        response = self.client.get(
            self.profile_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["email"],
            self.user.email
        )

        self.assertEqual(
            response.data["username"],
            self.user.username
        )

        self.assertEqual(
            response.data["first_name"],
            self.user.first_name
        )


    def test_unauthenticated_profile_access(self):

        response = self.client.get(
            self.profile_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


    def test_invalid_access_token(self):

        self.client.credentials(
            HTTP_AUTHORIZATION="Bearer invalid-access-token"
        )

        response = self.client.get(
            self.profile_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


    def test_profile_password_not_exposed(self):

        self.authenticate_user()

        response = self.client.get(
            self.profile_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotIn(
            "password",
            response.data
        )


    # --------------------------------------------------
    # Refresh token tests
    # --------------------------------------------------

    def test_successful_token_refresh(self):

        self.login_user()

        csrf_token = self.get_csrf_token()

        response = self.client.post(
            self.refresh_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn(
            "access",
            response.data
        )

        self.assertTrue(
            response.data["access"]
        )

        # Verify that the refreshed access token works
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )

        profile_response = self.client.get(
            self.profile_url
        )

        self.assertEqual(
            profile_response.status_code,
            status.HTTP_200_OK
        )


    def test_refresh_without_cookie(self):

        csrf_token = self.get_csrf_token()

        response = self.client.post(
            self.refresh_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


    def test_refresh_invalid_token(self):

        csrf_token = self.get_csrf_token()

        self.client.cookies["refresh_token"] = (
            "invalid-refresh-token"
        )

        response = self.client.post(
            self.refresh_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


    def test_refresh_without_csrf_token(self):

        self.login_user()

        response = self.client.post(
            self.refresh_url,
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )


    # --------------------------------------------------
    # Logout tests
    # --------------------------------------------------

    def test_successful_logout(self):

        self.login_user()

        csrf_token = self.get_csrf_token()

        response = self.client.post(
            self.logout_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["message"],
            "Logged out successfully."
        )


    def test_logout_removes_cookie(self):

        self.login_user()

        csrf_token = self.get_csrf_token()

        response = self.client.post(
            self.logout_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn(
            "refresh_token",
            response.cookies
        )

        self.assertEqual(
            response.cookies["refresh_token"].value,
            ""
        )

        self.assertEqual(
            str(response.cookies["refresh_token"]["max-age"]),
            "0"
        )


    def test_logout_blacklists_refresh_token(self):

        login_response = self.login_user()

        refresh_value = (
            login_response.cookies["refresh_token"].value
        )

        refresh_token = RefreshToken(refresh_value)

        token_id = refresh_token["jti"]

        csrf_token = self.get_csrf_token()

        response = self.client.post(
            self.logout_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertTrue(
            BlacklistedToken.objects.filter(
                token__jti=token_id
            ).exists()
        )


    def test_blacklisted_token_cannot_be_reused(self):

        login_response = self.login_user()

        old_refresh_token = (
            login_response.cookies["refresh_token"].value
        )

        csrf_token = self.get_csrf_token()

        logout_response = self.client.post(
            self.logout_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            logout_response.status_code,
            status.HTTP_200_OK
        )

        # Attempt to reuse the old refresh token
        self.client.cookies["refresh_token"] = (
            old_refresh_token
        )

        response = self.client.post(
            self.refresh_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )


    def test_logout_without_csrf_token(self):

        self.login_user()

        response = self.client.post(
            self.logout_url,
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )


    def test_logout_without_refresh_cookie(self):

        csrf_token = self.get_csrf_token()

        response = self.client.post(
            self.logout_url,
            {},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )