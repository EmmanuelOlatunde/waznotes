from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from django.db.models import Q
from .models import Note
from .serializers import NoteSerializer


class NoteListView(APIView):
    def get(self, request):
        notes = Note.objects.filter(user=request.user)

        q = request.query_params.get("q", "").strip()
        if q:
            notes = notes.filter(text__icontains=q)

        tag = request.query_params.get("tag", "").strip()
        if tag == "pinned":
            notes = notes.filter(pinned=True)
        elif tag and tag != "all":
            notes = notes.filter(tag=tag)

        serializer = NoteSerializer(notes, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = NoteSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class NoteDetailView(APIView):
    def get_object(self, pk, user):
        try:
            return Note.objects.get(pk=pk, user=user)
        except Note.DoesNotExist:
            return None

    def patch(self, request, pk):
        note = self.get_object(pk, request.user)
        if not note:
            return Response({"error": "Not found"}, status=404)
        serializer = NoteSerializer(note, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        note = self.get_object(pk, request.user)
        if not note:
            return Response({"error": "Not found"}, status=404)
        note.delete()
        return Response(status=204)


class NoteStatsView(APIView):
    def get(self, request):
        notes = Note.objects.filter(user=request.user)
        today = timezone.now().date()
        return Response({
            "total": notes.count(),
            "today": notes.filter(created_at__date=today).count(),
            "pinned": notes.filter(pinned=True).count(),
            "by_tag": {
                "note": notes.filter(tag="note").count(),
                "todo": notes.filter(tag="todo").count(),
                "idea": notes.filter(tag="idea").count(),
                "link": notes.filter(tag="link").count(),
                "money": notes.filter(tag="money").count(),
            }
        })
