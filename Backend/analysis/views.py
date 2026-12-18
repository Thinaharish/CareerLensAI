from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from resumes.models import Resume
from jobs.models import JobDescription

from .models import ResumeAnalysis

from .serializers import (
    AnalysisRequestSerializer,
    ResumeAnalysisSerializer,
)

from .services import calculate_match_score
from .chat_service import generate_career_answer
from .serializers import CareerChatSerializer

class AnalyzeResumeView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = AnalysisRequestSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        resume_id = serializer.validated_data["resume_id"]

        job_ids = serializer.validated_data["job_ids"]

        # Fetch the logged-in user's resume

        resume = get_object_or_404(
            Resume,
            id=resume_id,
            user=request.user
        )

        # Validate extracted resume content

        if not resume.extracted_text.strip():

            return Response(
                {
                    "detail": "Resume contains no extracted text."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Fetch the logged-in user's jobs

        jobs = list(
            JobDescription.objects.filter(
                id__in=job_ids,
                user=request.user
            )
        )

        if len(jobs) != len(job_ids):

            return Response(
                {
                    "detail": "One or more jobs were not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        analyses = []

        skipped_jobs = []

        # Compare resume against each job

        for job in jobs:

            result = calculate_match_score(
                resume.extracted_text,
                job.description
            )

            if result["match_score"] is None:

                skipped_jobs.append({
                    "job_id": str(job.id),
                    "job_title": job.job_title,
                    "reason": "No recognized job skills found."
                })

                continue

            analysis = ResumeAnalysis(
                resume=resume,
                job=job,
                match_score=result["match_score"],
                matched_skills=result["matched_skills"],
                missing_skills=result["missing_skills"],
            )

            analyses.append(analysis)

        # Handle jobs without recognized skills

        if not analyses:

            return Response(
                {
                    "detail": "Unable to calculate skill coverage.",
                    "skipped_jobs": skipped_jobs,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Save analysis history

        with transaction.atomic():

            ResumeAnalysis.objects.bulk_create(
                analyses
            )

        # Sort highest score first

        analyses.sort(
            key=lambda item: item.match_score,
            reverse=True
        )

        response_serializer = ResumeAnalysisSerializer(
            analyses,
            many=True
        )

        return Response(
            {
                "message": "Resume analysis completed.",
                "total_jobs": len(analyses),
                "best_match": analyses[0].job.job_title,
                "highest_score": analyses[0].match_score,
                "results": response_serializer.data,
                "skipped_jobs": skipped_jobs,
            },
            status=status.HTTP_201_CREATED
        )


class AnalysisHistoryView(generics.ListAPIView):

    permission_classes = [IsAuthenticated]

    serializer_class = ResumeAnalysisSerializer

    def get_queryset(self):

        return ResumeAnalysis.objects.filter(
            resume__user=self.request.user,
            job__user=self.request.user
        ).select_related(
            "resume",
            "job"
        ).order_by("-created_at")


class AnalysisDetailView(
    generics.RetrieveDestroyAPIView
):

    permission_classes = [IsAuthenticated]

    serializer_class = ResumeAnalysisSerializer

    def get_queryset(self):

        return ResumeAnalysis.objects.filter(
            resume__user=self.request.user,
            job__user=self.request.user
        ).select_related(
            "resume",
            "job"
        )

class CareerChatView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = CareerChatSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        resume = get_object_or_404(
            Resume,
            id=data["resume_id"],
            user=request.user
        )

        # Fetch authorized job descriptions

        job_ids = data["job_ids"]

        jobs_by_id = JobDescription.objects.filter(
            user=request.user,
            id__in=job_ids
        ).in_bulk()

        if len(jobs_by_id) != len(job_ids):

            return Response(
                {
                    "detail": "One or more jobs were not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        # Preserve selected job order

        jobs = [
            jobs_by_id[job_id]
            for job_id in job_ids
        ]

        try:

            result = generate_career_answer(
                question=data["question"],
                resume=resume,
                jobs=jobs,
                history=data.get("history", [])
            )

            return Response(
                {
                    "answer": result["answer"],
                    "sources": result["sources"],
                    "resume_title": resume.title,
                    "jobs": [
                        {
                            "number": index,
                            "title": job.job_title,
                        }
                        for index, job in enumerate(
                            jobs,
                            start=1
                        )
                    ],
                },
                status=status.HTTP_200_OK
            )

        except ValueError as error:

            return Response(
                {
                    "detail": str(error)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        except RuntimeError:

            return Response(
                {
                    "detail": (
                        "AI service is temporarily unavailable. "
                        "Please try again shortly."
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )    