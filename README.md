# CareerLens AI

**Thinaharish M · Option 4 — Career Intelligence Assistant**

CareerLens compares one resume with several job descriptions. It answers two different questions. **Which listed skills appear in the resume?** A Python service calculates that score. **How does the candidate’s experience relate to a role?** A conversational assistant uses excerpts from the selected documents to explain the evidence.

[Application screenshots](docs/screenshots/)

## Run locally

The development environment used Python 3.14, Node.js 24 and npm 11. Start both PowerShell terminals at the repository root after cloning. The local database is SQLite.

### Terminal 1 — Django API

```powershell
Set-Location Backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Open `Backend/.env` locally. Set `SECRET_KEY` to the generated value in single quotes. Set `GEMINI_API_KEY` to your own key from [Google AI Studio](https://aistudio.google.com/api-keys). The model used during development was `gemini-3.5-flash-lite`. Set `GEMINI_MODEL` to a model available to your project. Use `DEBUG=True` only for local development. Keep credentials out of Git and the frontend.

```powershell
python manage.py migrate
python manage.py check
python manage.py runserver
```

Keep the API running at http://127.0.0.1:8000.

### Terminal 2 — React UI

```powershell
Set-Location Frontend
npm ci
npm run dev
```

Open http://localhost:5173, create an account and sign in. The interface uses React Router, Tailwind CSS, Lucide icons and Framer Motion.

## Try a reproducible comparison

1. Save the following fictional resume as `sample.txt` and upload it under **My Resumes**. Use View to check the extracted text. The upload form also accepts PDF and DOCX files up to 5 MB.

   > Built internal services in Python and Django. Used MySQL for storage and Redis for caching.

2. In **Job Analysis**, create two entries using the descriptions below.

   | Title | Description |
   | --- | --- |
   | Backend Developer | Build services using Python, Django, MySQL and Redis. Deploy with Docker on AWS. |
   | Data Analyst | Analyze business data using Python, SQL and Power BI. Prepare weekly reports. |

3. In **Skill Gap Analysis**, select the resume and both jobs. Expected coverage is **66.67%** for Backend Developer (4 of 6) and **33.33%** for Data Analyst (1 of 3). The matcher treats MySQL and SQL as separate terms.
4. In **AI Assistant**, select the same documents and check the job numbers. Ask “Which role has more evidence in my resume? Cite the relevant excerpts.” Follow up with “Give me two interview questions about Redis caching.” Check the answer against the sample text. It mentions caching but gives no performance figures.

Use fictional data for demonstrations. Chat sends the question, retrieved text and recent conversation to Gemini. Excerpts can contain contact details even when the model is instructed to omit them from its answer.

## Architecture

```mermaid
flowchart TD
    UI[React and Vite] --> API[Django REST Framework]
    API --> Auth[JWT authentication and ownership checks]
    Auth --> Docs[Resume text and job descriptions]
    Docs --> Score[Skill dictionary and set operations]
    Score --> History[(SQLite analysis history)]
    Docs --> Search[Chunking and TF-IDF retrieval]
    Search --> Prompt[Source labels and recent conversation]
    Prompt --> Gemini[Gemini]
    Gemini --> Chat[Answer and retrieval metadata]
    Chat --> UI
    History --> UI
```

The Django apps separate accounts, resumes, jobs and analysis. The analysis views validate requests and scope document lookups to the signed-in user. Chat preserves the submitted job order so a follow-up about Job #2 refers to the same selection. Comparison sorts results by coverage and saves the batch in a database transaction. History queries load the associated resume and job with `select_related`.

## How scoring works

`Backend/analysis/services.py` normalizes case and whitespace and matches aliases using regular expressions with word boundaries. For example, DRF and Django REST Framework map to one skill. Sets prevent repeated mentions from inflating the score.

**Coverage = 100 × distinct matched job skills / distinct recognized job skills**, rounded to two decimal places.

A job with no recognized skills is listed in `skipped_jobs`. If every job is skipped, the API returns 400 with the reasons. This avoids assigning a misleading zero. The score measures textual coverage only. It gives equal weight to required and optional skills and cannot establish seniority, proficiency or whether a mention is negated. Comparison can run without a Gemini request.

## Retrieval and language model decisions

- **Chunking.** `retrieval.py` splits each source into 150-word windows with a 30-word overlap. The overlap preserves some context across boundaries. Fixed windows can still split a project description. Each chunk receives a source label and a one-based ID.
- **Retrieval.** A Windows application control policy blocked a compiled scikit-learn dependency during development. The replacement uses Python's standard library to tokenize text, remove common words, calculate smoothed TF-IDF weights and rank chunks by cosine similarity. This keeps technical terms easy to inspect and removes that dependency from the retrieval path.
- **Embeddings and storage.** Sparse vectors are rebuilt in memory for each request. For a small selection of documents this avoids a separate embedding service, vector database and index synchronization. It also repeats work and misses some paraphrases. Dense embeddings with a persistent index would be worth evaluating against the same sample questions as the document collection grows.
- **Source balance.** Chat takes up to three chunks per source. A single long resume cannot take all the available positions. Zero-similarity excerpts can still be selected. Returned similarity values describe query overlap, not confidence in an answer.
- **Conversation.** `chat_service.py` adds user questions from the last four messages to the retrieval query. It passes the last six messages to the model alongside the excerpts and current question. These are message limits, not a fixed token budget. The service calls the Google GenAI SDK directly, keeping retrieval, prompt construction and generation in separate functions without an orchestration framework.
- **Model.** The initial Gemini 2.5 Flash request returned a model availability error. Gemini 3.5 Flash Lite worked in the development project. The model is configurable. Temperature is 0.2, the output limit is 1,500 tokens and the client timeout is 30 seconds.
- **Guardrails.** The prompt treats document content and history as untrusted, asks for source references and distinguishes missing evidence from missing ability. It directs Gemini to avoid invented qualifications, percentages and private contact details. These instructions can fail. The returned source list identifies retrieved chunks and does not independently verify each claim.
- **Observability.** `ai_service.py` logs model and elapsed time on success and exception type and code on failure. A generation service failure maps to HTTP 503. During development, a temporary high-demand response was followed by a successful retry.

## API reference

Paths below use the local `/api/` prefix. Protected endpoints expect `Authorization: Bearer <access-token>`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `auth/csrf/` | Obtain the CSRF token and retain the cookie |
| POST | `auth/register/` | Create an account |
| POST | `auth/login/` | Return access token and user, set refresh cookie |
| POST | `auth/token/refresh/` | Request an access token using the cookie |
| POST | `auth/logout/` | Blacklist the refresh token and clear the cookie |
| GET | `auth/profile/` | Read the current profile |
| GET, POST | `resumes/` | List or upload resumes using multipart title and file |
| GET, DELETE | `resumes/{id}/` | Preview extracted text or delete a resume |
| GET, POST | `jobs/` | List or create job descriptions |
| PUT, DELETE | `jobs/{id}/` | Update or remove a job |
| POST | `analysis/compare/` | Send resume_id and job_ids to save ranked comparisons |
| GET | `analysis/history/` | List previous comparisons, newest first |
| GET, DELETE | `analysis/{uuid}/` | Read or remove an analysis |
| POST | `analysis/chat/` | Send resume_id, ordered job_ids, question and optional history |

For login, refresh and logout, send the matching CSRF cookie and `X-CSRFToken` header. The refresh cookie is HttpOnly and scoped to `/api/auth/`. A missing or inaccessible selected document returns 404. Chat returns the answer, source metadata, resume title and numbered jobs.

## Verification and engineering practices

Run these checks from the respective directories with the backend environment activated.

```powershell
# Backend
python manage.py check
python manage.py test accounts --verbosity 2

# Frontend in a separate terminal
npm run lint
npm run build
```

The local authentication suite passed 33 tests covering registration, password handling, CSRF, login, profile access, refresh and logout. The Vite build succeeded with a large JavaScript chunk warning. The authentication suite does not establish retrieval quality. The sample workflow above provides a manual check for scoring, source attribution and follow-up behavior.

## AI-assisted development

ChatGPT helped draft React components, authentication tests and documentation, and interpret Django, Gemini and ESLint errors. Local checks included PowerShell commands, Postman requests, Django shell experiments and browser walkthroughs. One useful correction came from running the suggested retrieval code locally, where the compiled library failed to load. The standard-library implementation made the retrieval calculation easier to inspect.

For repeatable review, keep the exact sample inputs and expected scores together, run the tests after authentication changes and check generated answers against source text. Avoid accepting generated package choices or API assumptions without running them. Use synthetic data and redact credentials from shared debugging material.

## Production plan and future work

The current setup is for local development. A proposed AWS deployment would serve the Vite build through CloudFront and S3, run Django containers on ECS Fargate behind a load balancer, use RDS PostgreSQL for application data and keep uploads in a private S3 bucket. Use HTTPS, restricted origins, secure cookies, managed secrets and least-privilege service roles.

Move document parsing to queue-backed workers, scan uploads and apply retention and deletion policies. Cache chunks by user and document version. Add per-user rate limits, bounded retries for transient provider failures and monitoring for latency, 503 rates and token use. Keep document text out of operational logs.

The first testing priority would be cross-user access checks and mocked provider failures. Next, evaluate retrieval with labeled questions, including paraphrases and questions with no supporting evidence. Measure relevant-chunk recall, citation accuracy and unsupported claims before adopting hybrid search. Other improvements include contact redaction before generation, a context token budget, route-level frontend code splitting and automated build checks in CI.
