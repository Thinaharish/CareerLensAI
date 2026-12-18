import uuid

from django.db import models
from resumes.models import Resume
from jobs.models import JobDescription


class ResumeAnalysis(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    resume = models.ForeignKey(
        Resume,
        on_delete=models.CASCADE,
        related_name="analyses"
    )

    job = models.ForeignKey(
        JobDescription,
        on_delete=models.CASCADE,
        related_name="analyses"
    )

    match_score = models.FloatField(
        default=0
    )

    matched_skills = models.JSONField(
        default=list
    )

    missing_skills = models.JSONField(
        default=list
    )

    experience_analysis = models.TextField(
        blank=True
    )

    recommendations = models.JSONField(
        default=list
    )

    interview_questions = models.JSONField(
        default=list
    )

    ai_summary = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["-created_at"]

        constraints = [
            models.CheckConstraint(
                condition=models.Q(
                    match_score__gte=0,
                    match_score__lte=100
                ),
                name="valid_resume_match_score"
            )
        ]

    def __str__(self):
        return (
            f"{self.resume.title} - "
            f"{self.job.job_title} - "
            f"{self.match_score}%"
        )