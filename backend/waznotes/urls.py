from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("auth_app.urls")),
    path("api/notes/", include("notes.urls")),
    path("webhook/", include("notes.webhook_urls")),
]
