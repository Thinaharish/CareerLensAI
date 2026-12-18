from rest_framework import serializers
from .models import JobDescription


class JobDescriptionSerializer(serializers.ModelSerializer):

    class Meta:
        model = JobDescription

        fields = [
            "id",
            "job_title",
            "company_name",
            "location",
            "description",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_job_title(self, value):

        value = value.strip()

        if len(value) < 3:
            raise serializers.ValidationError(
                "Job title must contain at least 3 characters."
            )

        return value

    def validate_description(self, value):

        value = value.strip()

        if len(value) < 50:
            raise serializers.ValidationError(
                "Job description must contain at least 50 characters."
            )

        return value