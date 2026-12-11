# Prachina Kannada (ಪ್ರಾಚೀನ ಕನ್ನಡ) — Backend API

FastAPI backend for **Prachina Kannada**, providing secure stone/manuscript image upload, OpenCV inscription preprocessing, modular Ancient Kannada OCR orchestration, Gemini-powered Modern Kannada translation and scholarly interpretation, historical epigraphy & glossary APIs, workspace history persistence, and UTF-8 exports.

---

## Architecture Overview

- **Framework**: Python 3.11+ & FastAPI (`/api/v1`)
- **Database**: SQLite via SQLAlchemy 2.x (designed with portable column types for seamless PostgreSQL migration)
- **Image Processing**: OpenCV (`opencv-python-headless`) + Pillow + NumPy
- **AI Integration**: Official `google-genai` SDK (`GEMINI_API_KEY` + `GEMINI_MODEL` configured purely via environment variables)
- **OCR Architecture**: Modular provider interface (`app/providers/base_ocr.py`)
  - `custom` (`CustomKannadaOcrProvider`): Ready for custom-trained ONNX/PyTorch epigraphic OCR checkpoints. **Never fabricates OCR text or numeric confidence scores**—returns explicit `model_not_configured` status until trained weights are configured.
  - `gemini_experimental` (`GeminiClientProvider`): Optional experimental visual reading when explicitly enabled via `OCR_PROVIDER=gemini_experimental` and clearly labeled experimental in every response.

---

## Quick Start (Linux / macOS)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your GEMINI_API_KEY and GEMINI_MODEL (optional for non-AI routes)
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
| `OCR_PROVIDER` | `custom` or `gemini_experimental` | `custom` |
| `CUSTOM_OCR_MODEL_PATH` | Filesystem path to trained Ancient Kannada OCR weights | `""` |
| `CUSTOM_OCR_FRAMEWORK` | Inference runtime (`onnx`, etc.) | `onnx` |
| `GEMINI_API_KEY` | Server-side Gemini API key (never exposed to frontend) | `""` |
| `GEMINI_MODEL` | Gemini model ID from env (never hardcoded) | `""` |

---

## Connecting Custom Ancient Kannada OCR Weights

1. Place your trained model file (e.g., `halegannada_crnn.onnx`) in a secure directory on the server.
2. Implement your model's tensor preprocessing/decoding inside `app/providers/custom_ocr.py` (`CustomKannadaOcrProvider.recognize`).
3. Set in `backend/.env`:
   ```env
   OCR_PROVIDER=custom
   CUSTOM_OCR_MODEL_PATH=/path/to/halegannada_crnn.onnx
   CUSTOM_OCR_FRAMEWORK=onnx
   ```
4. Restart `uvicorn` and verify `"custom_ocr_model_configured": true` at `GET /api/v1/health`.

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
