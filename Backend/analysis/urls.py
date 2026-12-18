from django.urls import path

from .views import (
    AnalyzeResumeView,
    AnalysisHistoryView,
    AnalysisDetailView,
    CareerChatView,
)


urlpatterns = [

    path(
        "compare/",
        AnalyzeResumeView.as_view(),
        name="analyze-resume"
    ),

    path(
        "history/",
        AnalysisHistoryView.as_view(),
        name="analysis-history"
    ),

    path(
        "<uuid:pk>/",
        AnalysisDetailView.as_view(),
        name="analysis-detail"
    ),

    path(
        "chat/",
        CareerChatView.as_view(),
        name="career-chat"
    ),

]