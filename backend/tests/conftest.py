import io
import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))


@pytest.fixture()
def isolated_env(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    storage_dir = tmp_path / "storage"
    db_path = tmp_path / "test_prachina.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{db_path.as_posix()}")
    monkeypatch.setenv("STORAGE_DIR", str(storage_dir))
    monkeypatch.setenv("MAX_UPLOAD_SIZE_MB", "1")
    monkeypatch.setenv("OCR_PROVIDER", "custom")
    monkeypatch.setenv("CUSTOM_OCR_MODEL_PATH", "")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("GEMINI_MODEL", "")
    monkeypatch.setenv("RATE_LIMIT_PER_MINUTE", "500")

    from app.config import get_settings
    from app.providers.gemini_vision_ocr import reset_model_cooldowns
    get_settings.cache_clear()
    reset_model_cooldowns()

    import app.database as db_mod
    import app.main as main_mod

    db_mod.reset_engine()
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    return test_app, db_mod, get_settings()


@pytest.fixture()
def client(isolated_env):
    app, _, _ = isolated_env
    with TestClient(app) as test_client:
        yield test_client


def make_test_image_bytes(fmt: str = "PNG", size=(320, 180)) -> bytes:
    img = Image.new("RGB", size, color=(42, 48, 44))
    draw = ImageDraw.Draw(img)
    draw.rectangle([20, 20, size[0] - 20, size[1] - 20], outline=(210, 180, 120), width=3)
    draw.line([40, 60, size[0] - 40, 60], fill=(235, 225, 200), width=4)
    draw.line([40, 110, size[0] - 60, 110], fill=(235, 225, 200), width=4)
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return buf.getvalue()
