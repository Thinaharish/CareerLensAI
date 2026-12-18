from rest_framework import serializers

from .models import ResumeAnalysis


class AnalysisRequestSerializer(serializers.Serializer):

    resume_id = serializers.UUIDField()

    job_ids = serializers.ListField(
        child=serializers.UUIDField(),
        allow_empty=False,
        max_length=20
    )

    def validate_job_ids(self, value):

        if len(value) != len(set(value)):
            raise serializers.ValidationError(
                "Duplicate job IDs are not allowed."
            )

        return value


class ResumeAnalysisSerializer(serializers.ModelSerializer):

    resume_title = serializers.CharField(
        source="resume.title",
        read_only=True
    )

    job_title = serializers.CharField(
        source="job.job_title",
        read_only=True
    )

    company_name = serializers.CharField(
        source="job.company_name",
        read_only=True
    )

    location = serializers.CharField(
        source="job.location",
        read_only=True
    )

    class Meta:

        model = ResumeAnalysis

        fields = [
            "id",
            "resume",
            "resume_title",
            "job",
            "job_title",
            "company_name",
            "location",
            "match_score",
            "matched_skills",
            "missing_skills",
            "experience_analysis",
            "recommendations",
            "interview_questions",
            "ai_summary",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields
class ConversationMessageSerializer(
    serializers.Serializer
):

    role = serializers.ChoiceField(
        choices=["user", "assistant"]
    )

    content = serializers.CharField(
        max_length=5000
    )


class CareerChatSerializer(serializers.Serializer):

    resume_id = serializers.UUIDField()

    job_ids = serializers.ListField(
        child=serializers.UUIDField(),
        allow_empty=False,
        max_length=5
    )

    question = serializers.CharField(
        max_length=2000,
        trim_whitespace=True
    )

    history = ConversationMessageSerializer(
        many=True,
        required=False,
        max_length=6
    )

    def validate_job_ids(self, value):

        if len(value) != len(set(value)):
            raise serializers.ValidationError(
                "Duplicate job IDs are not allowed."
            )

        return value        