from django.urls import path
from .views import NoteListView, NoteDetailView, NoteStatsView

urlpatterns = [
    path("", NoteListView.as_view(), name="notes-list"),
    path("<int:pk>/", NoteDetailView.as_view(), name="notes-detail"),
    path("stats/", NoteStatsView.as_view(), name="notes-stats"),
]
