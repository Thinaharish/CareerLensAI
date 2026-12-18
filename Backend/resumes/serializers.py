from pathlib import Path
from zipfile import BadZipFile

from rest_framework import serializers
from pypdf.errors import PdfReadError
from docx.opc.exceptions import PackageNotFoundError

from .models import Resume
from .services import extract_resume_text


class ResumeSerializer(serializers.ModelSerializer):

    class Meta:
        model = Resume

        fields = [
            "id",
            "title",
            "file",
            "extracted_text",
            "uploaded_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "extracted_text",
            "uploaded_at",
            "updated_at",
        ]

        extra_kwargs = {
            "file": {"write_only": True}
        }

    # File validation
    def validate_file(self, file):

        allowed_extensions = [".pdf", ".docx", ".txt"]

        extension = Path(file.name).suffix.lower()

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Only PDF, DOCX and TXT files are allowed."
            )

        max_size = 5 * 1024 * 1024

        if file.size > max_size:
            raise serializers.ValidationError(
                "File size must not exceed 5 MB."
            )

        if file.size == 0:
            raise serializers.ValidationError(
                "Empty files are not allowed."
            )

        return file

    # Extract resume content
    def validate(self, attrs):

        file = attrs.get("file")

        if file:
            try:
                extracted_text = extract_resume_text(file)

            except (
                UnicodeDecodeError,
                PdfReadError,
                BadZipFile,
                PackageNotFoundError,
                ValueError,
                KeyError,
            ) as error:
                raise serializers.ValidationError({
                    "file": "Unable to extract text from this document."
                }) from error

            attrs["extracted_text"] = extracted_text

        return attrs