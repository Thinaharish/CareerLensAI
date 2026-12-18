from pathlib import Path

from pypdf import PdfReader
from docx import Document


# PDF text extraction
def extract_pdf_text(file):
    reader = PdfReader(file)

    if reader.is_encrypted:
        raise ValueError("Password-protected PDFs are not supported.")

    text = []

    for page in reader.pages:
        page_text = page.extract_text()

        if page_text:
            text.append(page_text)

    return "\n".join(text).strip()


# DOCX text extraction
def extract_docx_text(file):
    document = Document(file)

    text = []

    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            text.append(paragraph.text)

    # Extract text from tables
    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    text.append(cell.text)

    return "\n".join(text).strip()


# TXT text extraction
def extract_txt_text(file):
    return file.read().decode("utf-8-sig").strip()


# Main text extraction function
def extract_resume_text(file):
    extension = Path(file.name).suffix.lower()

    file.seek(0)

    try:
        if extension == ".pdf":
            text = extract_pdf_text(file)

        elif extension == ".docx":
            text = extract_docx_text(file)

        elif extension == ".txt":
            text = extract_txt_text(file)

        else:
            raise ValueError(
                "Only PDF, DOCX and TXT files are supported."
            )

        if not text:
            raise ValueError(
                "No readable text found in the resume."
            )

        return text

    finally:
        file.seek(0)