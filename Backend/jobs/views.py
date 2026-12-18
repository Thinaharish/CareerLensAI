from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import SearchFilter

from .models import JobDescription
from .serializers import JobDescriptionSerializer


class JobListCreateView(generics.ListCreateAPIView):

    serializer_class = JobDescriptionSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter]

    search_fields = [
        "job_title",
        "company_name",
        "location",
        "description",
    ]

    def get_queryset(self):

        return JobDescription.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):

        serializer.save(user=self.request.user)


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = JobDescriptionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return JobDescription.objects.filter(
            user=self.request.user
        )