import re


# Centralized skill dictionary

SKILL_DATABASE = {

    # Programming languages
    "Python": ["python", "python3", "python 3"],
    "Java": ["java"],
    "JavaScript": ["javascript", "js"],
    "TypeScript": ["typescript"],
    "C++": ["c++"],
    "C#": ["c#"],
    "Go": ["golang", "go programming"],
    "PHP": ["php"],

    # Backend frameworks
    "Django": ["django"],
    "Django REST Framework": [
        "django rest framework",
        "drf",
    ],
    "Flask": ["flask"],
    "FastAPI": ["fastapi", "fast api"],
    "Node.js": ["node.js", "nodejs"],
    "Spring Boot": ["spring boot"],

    # Frontend
    "React": ["react", "react.js", "reactjs"],
    "Next.js": ["next.js", "nextjs"],
    "Angular": ["angular"],
    "Vue.js": ["vue.js", "vuejs"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "Tailwind CSS": ["tailwind", "tailwind css"],
    "Bootstrap": ["bootstrap"],

    # Databases
    "SQL": ["sql"],
    "MySQL": ["mysql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb", "mongo db"],
    "SQLite": ["sqlite"],
    "Redis": ["redis"],
    "Oracle": ["oracle database", "oracle sql"],

    # Cloud
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure", "microsoft azure"],
    "GCP": ["gcp", "google cloud platform"],

    # DevOps
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes", "k8s"],
    "Jenkins": ["jenkins"],
    "Terraform": ["terraform"],
    "Git": ["git"],
    "GitHub": ["github"],
    "GitLab": ["gitlab"],
    "Linux": ["linux"],
    "CI/CD": [
        "ci/cd",
        "ci cd",
        "continuous integration",
    ],

    # APIs and architecture
    "REST API": [
        "rest api",
        "rest apis",
        "restful api",
        "restful apis",
    ],
    "GraphQL": ["graphql"],
    "Microservices": [
        "microservices",
        "microservice",
    ],
    "WebSockets": ["websocket", "websockets"],
    "JWT": ["jwt", "json web token"],
    "OAuth": ["oauth", "oauth2"],

    # Background processing
    "Celery": ["celery"],
    "RabbitMQ": ["rabbitmq"],
    "Kafka": ["kafka", "apache kafka"],
    "Asyncio": ["asyncio"],

    # Data science
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "Matplotlib": ["matplotlib"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "Power BI": ["power bi", "powerbi"],
    "Tableau": ["tableau"],
    "Statistics": ["statistics", "statistical analysis"],

    # Artificial intelligence
    "Machine Learning": ["machine learning", "ml"],
    "Deep Learning": ["deep learning"],
    "NLP": ["nlp", "natural language processing"],
    "TensorFlow": ["tensorflow"],
    "PyTorch": ["pytorch"],
    "Generative AI": [
        "generative ai",
        "genai",
        "gen ai",
    ],
    "LLM": [
        "llm",
        "llms",
        "large language model",
        "large language models",
    ],
    "OpenAI": ["openai"],
    "LangChain": ["langchain"],
    "LangGraph": ["langgraph"],
    "RAG": [
        "rag",
        "retrieval augmented generation",
        "retrieval-augmented generation",
    ],
    "Vector Database": [
        "vector database",
        "vector databases",
        "vector db",
    ],
    "ChromaDB": ["chromadb", "chroma db"],
    "FAISS": ["faiss"],
    "Prompt Engineering": ["prompt engineering"],
    "AI Agents": ["ai agents", "ai agent"],

    # Testing
    "Pytest": ["pytest"],
    "Unit Testing": [
        "unit testing",
        "unit tests",
        "unittest",
    ],
    "Selenium": ["selenium"],
    "Postman": ["postman"],
}


def normalize_text(text):
    """
    Convert text to lowercase and normalize whitespace.
    """

    if not text:
        return ""

    text = text.lower()

    text = re.sub(r"\s+", " ", text)

    return text.strip()


def extract_skills(text):
    """
    Extract recognized skills from the supplied text.
    """

    normalized_text = normalize_text(text)

    detected_skills = set()

    for skill, aliases in SKILL_DATABASE.items():

        for alias in aliases:

            pattern = (
                r"(?<!\w)"
                + re.escape(alias)
                + r"(?!\w)"
            )

            if re.search(pattern, normalized_text):

                detected_skills.add(skill)

                break

    return sorted(detected_skills)


def calculate_match_score(resume_text, job_description):
    """
    Calculate skill coverage between a resume
    and a job description.
    """

    resume_skills = set(
        extract_skills(resume_text)
    )

    job_skills = set(
        extract_skills(job_description)
    )

    matched_skills = resume_skills.intersection(
        job_skills
    )

    missing_skills = job_skills.difference(
        resume_skills
    )

    additional_skills = resume_skills.difference(
        job_skills
    )

    if not job_skills:
        match_score = None

    else:
        match_score = round(
            (len(matched_skills) / len(job_skills)) * 100,
            2
        )

    return {
        "match_score": match_score,
        "resume_skills": sorted(resume_skills),
        "job_skills": sorted(job_skills),
        "matched_skills": sorted(matched_skills),
        "missing_skills": sorted(missing_skills),
        "additional_skills": sorted(additional_skills),
        "total_resume_skills": len(resume_skills),
        "total_job_skills": len(job_skills),
        "total_matched_skills": len(matched_skills),
        "total_missing_skills": len(missing_skills),
    }