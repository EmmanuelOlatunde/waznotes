from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import User


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get("phone", "").strip()
        password = request.data.get("password", "")

        if not phone or not password:
            return Response({"error": "Phone and password required"}, status=400)

        if User.objects.filter(phone=phone).exists():
            return Response({"error": "Phone already registered"}, status=400)

        if len(password) < 6:
            return Response({"error": "Password must be at least 6 characters"}, status=400)

        user = User.objects.create_user(phone=phone, password=password)
        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "phone": user.phone,
        }, status=201)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get("phone", "").strip()
        password = request.data.get("password", "")

        user = authenticate(request, username=phone, password=password)
        if not user:
            return Response({"error": "Invalid phone or password"}, status=401)

        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "phone": user.phone,
        })


class MeView(APIView):
    def get(self, request):
        return Response({"phone": request.user.phone})
