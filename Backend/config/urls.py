"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path,include

urlpatterns = [
    path('admin/', admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/resumes/",include("resumes.urls")),
    path("api/jobs/", include("jobs.urls")),
    path("api/analysis/",include("analysis.urls")),
]

"""9g5FehGEIafLC8TFyfaHHYPuZUMnkYLLQvxEZMObnK3gffb11WDzurzgSU0h78av"""
"""eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzk3Mzg5NzM1LCJpYXQiOjE3OTczODg4MzUsImp0aSI6IjEzMGYyMTllYmU0ZTRkMzg5NjZkNTJiZDgxNDQwZmQ5IiwidXNlcl9pZCI6IjIifQ.jVltHakmVamLx8-9vivEkn955-aon8-bFcsxvr3xVBc"""