import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import (
    districts,
    exports,
    glossary,
    health,
    heritage,
    history,
    inscriptions,
    recognition,
    translation,
    upload,
)
from app.config import get_settings
from app.database import create_session, init_db
from app.services.seed_data import seed_database
from app.utils.file_storage import cleanup_expired_uploads
from app.utils.rate_limit import RateLimitMiddleware

settings = get_settings()

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("prachina_kannada")


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings.ensure_directories()
    init_db()
    db = create_session()
    try:
        seed_database(db)
        removed = cleanup_expired_uploads(db, settings)
        if removed:
            logger.info("Cleaned up %d expired uploaded images on startup.", removed)
    finally:
        db.close()
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.api_version,
        description=(
            "Backend API for Prachina Kannada (ಪ್ರಾಚೀನ ಕನ್ನಡ) — Ancient Kannada inscription "
            "preprocessing, modular epigraphic OCR orchestration, Gemini-powered modern Kannada "
            "interpretation, and historical epigraphy archive."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url=f"{settings.api_v1_prefix}/openapi.json",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_origin_regex=settings.cors_origin_regex or None,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_middleware(RateLimitMiddleware, max_requests_per_minute=settings.rate_limit_per_minute)

    @app.exception_handler(HTTPException)
    async def http_exception_handler(_: Request, exc: HTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": "http_error",
                "message": str(exc.detail),
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(_: Request, exc: RequestValidationError):
        return JSONResponse(
            status_code=422,
            content={
                "error": "validation_error",
                "message": "Request validation failed.",
                "details": {"errors": exc.errors()},
            },
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(_: Request, exc: Exception):
        logger.exception("Unhandled server exception: %s", exc)
        return JSONResponse(
            status_code=500,
            content={
                "error": "internal_server_error",
                "message": "An unexpected server error occurred.",
            },
        )

    prefix = settings.api_v1_prefix
    app.include_router(health.router, prefix=prefix)
    app.include_router(upload.router, prefix=prefix)
    app.include_router(recognition.router, prefix=prefix)
    app.include_router(translation.router, prefix=prefix)
    app.include_router(inscriptions.router, prefix=prefix)
    app.include_router(glossary.router, prefix=prefix)
    app.include_router(history.router, prefix=prefix)
    app.include_router(exports.router, prefix=prefix)
    app.include_router(heritage.router, prefix=prefix)
    app.include_router(districts.router, prefix=prefix)

    return app


app = create_app()
