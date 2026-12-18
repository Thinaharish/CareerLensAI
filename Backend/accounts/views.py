from django.conf import settings
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_GET

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import AuthenticationFailed

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer

from .serializers import RegisterSerializer, LoginSerializer


# CSRF Token API
@require_GET
def csrf_token_view(request):
    response = JsonResponse({
        "csrfToken": get_token(request)
    })

    response["Cache-Control"] = "no-store"

    return response


# Registration API
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


# Login API
@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        response = Response({
            "access": data["access"],
            "user": data["user"],
            "message": "Login successful"
        }, status=status.HTTP_200_OK)

        response.set_cookie(
            key="refresh_token",
            value=data["refresh"],
            httponly=settings.JWT_COOKIE_HTTPONLY,
            secure=settings.JWT_COOKIE_SECURE,
            samesite=settings.JWT_COOKIE_SAMESITE,
            path="/api/auth/",
            max_age=int(
                settings.SIMPLE_JWT[
                    "REFRESH_TOKEN_LIFETIME"
                ].total_seconds()
            )
        )

        response["Cache-Control"] = "no-store"

        return response


# Refresh Token API
@method_decorator(csrf_protect, name="dispatch")
class RefreshTokenView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")

        if not refresh_token:
            return Response({
                "detail": "Refresh token not found."
            }, status=status.HTTP_401_UNAUTHORIZED)

        try:
            serializer = TokenRefreshSerializer(
                data={"refresh": refresh_token}
            )

            serializer.is_valid(raise_exception=True)

            response = Response({
                "access": serializer.validated_data["access"]
            }, status=status.HTTP_200_OK)

            response["Cache-Control"] = "no-store"

            return response

        except (TokenError, AuthenticationFailed):
            return Response({
                "detail": "Invalid or expired refresh token."
            }, status=status.HTTP_401_UNAUTHORIZED)


# Logout API
@method_decorator(csrf_protect, name="dispatch")
class LogoutView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")

        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()

            except TokenError:
                pass

        response = Response({
            "message": "Logged out successfully."
        }, status=status.HTTP_200_OK)

        response.delete_cookie(
            "refresh_token",
            path="/api/auth/",
            samesite=settings.JWT_COOKIE_SAMESITE
        )

        return response


# User Profile API
class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
        }, status=status.HTTP_200_OK)