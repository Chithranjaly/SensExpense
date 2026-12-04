from django.conf import settings
from rest_framework_simplejwt.settings import api_settings
from django.shortcuts import render
from .serializers import RegisterSerializer, MyTokenObtainPairSerializer
from rest_framework.views import APIView
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        access_token = serializer.validated_data["access"]
        refresh_token = serializer.validated_data["refresh"]

        response = Response(
            {"access": access_token},
            status=status.HTTP_200_OK
        )
        

        response.set_cookie(
            key=settings.REFRESH_COOKIE,
            value=refresh_token,
            max_age=int(api_settings.REFRESH_TOKEN_LIFETIME.total_seconds()),
            httponly=settings.REFRESH_COOKIE_HTTP_ONLY,
            secure=settings.REFRESH_COOKIE_SECURE,
            samesite=settings.REFRESH_COOKIE_SAMESITE,
            path="/api/v1/accounts/",
        )

        return response


class CookieTokenRefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get(settings.REFRESH_COOKIE)

        if not refresh_token:
            return Response({"detail": "Refresh token not found"}, status=status.HTTP_401_UNAUTHORIZED)

        serializer = TokenRefreshSerializer(
            data={"refresh": refresh_token}
        )
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError:
            return Response({"detail": "Refresh token is invalid or expired"}, status=status.HTTP_401_UNAUTHORIZED)

        access_token = serializer.validated_data["access"]

        response = Response({"access": access_token})

        if "refresh" in serializer.validated_data:
            response.set_cookie(
                key=settings.REFRESH_COOKIE,
                value=serializer.validated_data["refresh"],
                max_age=int(
                    api_settings.REFRESH_TOKEN_LIFETIME.total_seconds()
                ),
                httponly=settings.REFRESH_COOKIE_HTTP_ONLY,
                secure=settings.REFRESH_COOKIE_SECURE,
                samesite=settings.REFRESH_COOKIE_SAMESITE,
                path="/api/v1/accounts/",
            )

        return response

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        refresh = request.COOKIES.get(settings.REFRESH_COOKIE)

        if not refresh:
            return Response({"detail": "Refresh token not found"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            RefreshToken(refresh).blacklist()
        except TokenError:
            return Response({"detail": "Invalid or expired refresh token"}, status=status.HTTP_400_BAD_REQUEST)
        response = Response(status=status.HTTP_200_OK)
        response.delete_cookie(settings.REFRESH_COOKIE, path="/api/v1/accounts/")
        return response

class WhoAmIView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self,request):
        return Response({
            'username':request.user.username,
            'id':request.user.id
        })

