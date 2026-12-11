# Prachina Kannada (ಪ್ರಾಚೀನ ಕನ್ನಡ) — Backend API

FastAPI backend for **Prachina Kannada**, providing secure inscription-image upload, OpenCV image preprocessing, Gemini image recognition of Ancient Kannada inscriptions, separate Gemini-powered Modern Kannada translation, historical epigraphy and glossary APIs, workspace history persistence, and UTF-8 exports.

---

## Architecture Overview

- **Framework**: Python 3.11+ & FastAPI (`/api/v1`)
- **Database**: SQLite via SQLAlchemy 2.x (designed with portable column types for seamless PostgreSQL migration)
- **Image Processing**: OpenCV (`opencv-python-headless`) + Pillow + NumPy
- **AI Integration**: Official `google-genai` SDK; `GEMINI_API_KEY` is read only by the backend.
- **Image recognition**: A single `gemini` provider uses Google's Interactions API to send the uploaded image itself with structured JSON output. It preserves the original script and line breaks, marks uncertain/damaged characters, and does not invent unreadable text.
- **Translation**: A separate Gemini request creates Modern Kannada and, when requested, English translation/explanation. The original transcription remains separate and unchanged.

---

## Quick Start (Linux / macOS)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Set GEMINI_API_KEY in this backend-only .env file. Never put it in frontend variables.
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## Quick Start (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env with your GEMINI_API_KEY and GEMINI_MODEL
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`
- **Health Check**: `http://localhost:8000/api/v1/health`

---

## Environment Variables (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `CORS_ORIGINS` | Comma-separated allowed frontend origins | `http://localhost:3000,http://127.0.0.1:3000` |
| `DATABASE_URL` | SQLAlchemy connection URI (SQLite or PostgreSQL) | `sqlite:///.../storage/prachina_kannada.db` |
| `MAX_UPLOAD_SIZE_MB` | Maximum allowed inscription image size in MB | `15` |
| `UPLOAD_RETENTION_HOURS` | Automatic retention lifetime for uploaded files | `72` |
| `RATE_LIMIT_PER_MINUTE` | Sliding-window rate limit per client IP | `60` |
| `GEMINI_API_KEY` | Server-side Gemini API key (never exposed to frontend) | `""` |
| `GEMINI_MODEL` | Gemini model ID used by recognition, translation, and document chat through the Interactions API | `gemini-3.5-flash-lite` |
| `GEMINI_MAX_RETRIES` | Bounded retry attempts for transient API errors | `2` |
| `GEMINI_RETRY_BASE_DELAY_SECONDS` | Base delay for transient retries | `0.5` |
| `GEMINI_RETRY_MAX_DELAY_SECONDS` | Maximum transient retry delay | `2.5` |

`GEMINI_MODEL` is configurable for the Google AI Studio project associated with
`GEMINI_API_KEY`. The default above is the model recommended by Google's 404
message for users of the Interactions API. Model availability can vary by
account; if Gemini returns HTTP 404, verify the model is enabled for that
project and set `GEMINI_MODEL` to a model available to that account. The
backend reports the model error directly and does not fall back to another
model or provider.

---

## Core API Endpoints (`/api/v1`)

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Health check and provider configuration status |
| `POST` | `/upload` | Multipart image upload with MIME/magic-byte validation & SHA-256 dedupe |
| `POST` | `/images/{image_id}/preprocess` | Run OpenCV pipeline (resize, grayscale, denoise, CLAHE, threshold, sharpen, deskew, rotate, crop) |
| `GET` | `/images/{image_id}/variants/{variant_name}` | Serve original or preprocessed PNG variant safely |
| `DELETE` | `/images/{image_id}` | Permanently delete image and processed variants |
| `POST` | `/recognition/{image_id}` | Run preprocessing + OCR (`async_mode` supported via `202 Accepted`) |
| `GET` | `/recognition/{job_id}` | Poll recognition job status and extracted Unicode text |
| `POST` | `/recognition/{job_id}/correct` | Save manual paleographic text correction & optionally re-translate |
| `POST` | `/translation` | Translate Ancient Kannada text to Modern Kannada (`literal` / `simple` / `balanced`) |
| `GET` | `/inscriptions` | List verified historical inscriptions (period/district/dynasty filters + pagination) |
| `GET` | `/inscriptions/search` | Search inscriptions across English & Kannada fields |
| `GET` | `/inscriptions/{id}` | Retrieve full historical inscription record |
| `GET` | `/glossary` & `/glossary/search` | Browse and search historical Kannada glossary terms |
| `GET/POST/PATCH/DELETE` | `/history` | Manage saved workspace records & favourites |
| `POST` | `/exports/txt`, `/exports/json`, `/exports/report` | Download UTF-8 TXT, JSON, and combined scholarly reports |

---

## Running Automated Tests

```bash
cd backend
source .venv/bin/activate
pytest -v
```

---

## Docker

```bash
cd backend
docker build -t prachina-kannada-api .
docker run -p 8000:8000 --env-file .env prachina-kannada-api
```
