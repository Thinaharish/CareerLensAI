from django.db import transaction

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Resume
from .serializers import ResumeSerializer


# Resume Upload and List API
class ResumeListCreateView(generics.ListCreateAPIView):

    serializer_class = ResumeSerializer

    permission_classes = [IsAuthenticated]

    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Resume.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(
            user=self.request.user
        )


# Resume Detail and Delete API
class ResumeDetailView(generics.RetrieveDestroyAPIView):

    serializer_class = ResumeSerializer

    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Resume.objects.filter(
            user=self.request.user
        )

    def perform_destroy(self, instance):
        resume_file = instance.file

        instance.delete()

        if resume_file:
            transaction.on_commit(
                lambda: resume_file.delete(save=False)
            )