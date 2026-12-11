import base64
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from app.providers.gemini_vision_ocr import GeminiVisionOcrProvider
from app.providers.gemini_utils import format_gemini_error


def test_gemini_interaction_receives_uploaded_image_bytes(isolated_env):
    _, _, settings = isolated_env
    settings.gemini_api_key = "test-key-not-real"
    settings.gemini_model = "gemini-3.5-flash-lite"
    image_bytes = b"\x89PNG\r\n\x1a\nactual-upload-bytes"
    captured = {}

    def create(**kwargs):
        captured.update(kwargs)
        return SimpleNamespace(output_text='{"extracted_text": ""}', status="completed")

    fake_client = SimpleNamespace(interactions=SimpleNamespace(create=create))
    provider = GeminiVisionOcrProvider(settings)

    with patch("app.providers.gemini_interactions.genai.Client", return_value=fake_client):
        provider._call_vision_model(
            image_bytes=image_bytes,
            mime_type="image/png",
            prompt="Read visible characters.",
            model_name="gemini-3.5-flash-lite",
        )

    sent_image = next(item for item in captured["input"] if item["type"] == "image")
    assert base64.b64decode(sent_image["data"]) == image_bytes
    assert sent_image["mime_type"] == "image/png"
    assert captured["model"] == "gemini-3.5-flash-lite"
    assert captured["input"][0] == {"type": "text", "text": "Read visible characters."}
    assert captured["response_format"]["mime_type"] == "application/json"


def test_invalid_api_key_error_is_clear_and_does_not_echo_secret():
    class InvalidKeyError(Exception):
        code = 400
        message = "API key not valid: secret-test-value"

    message = format_gemini_error(
        InvalidKeyError("API key not valid: secret-test-value"),
        "gemini-3.5-flash-lite",
        "secret-test-value",
        "Gemini recognition",
    )
    assert "Check the backend GEMINI_API_KEY" in message
    assert "secret-test-value" not in message


@pytest.mark.parametrize(
    ("status_code", "expected"),
    [
        (400, "request. Details:"),
        (401, "HTTP 401"),
        (403, "HTTP 403"),
        (404, "HTTP 404"),
        (429, "HTTP 429"),
        (500, "HTTP 500"),
        (503, "HTTP 503"),
    ],
)
def test_gemini_http_errors_are_actionable_and_redact_key(status_code, expected):
    class GeminiHttpError(Exception):
        code = status_code

    error = GeminiHttpError(f"Gemini error {status_code}: API key secret-test-value")
    message = format_gemini_error(
        error,
        "gemini-3.5-flash-lite",
        "secret-test-value",
        "Gemini recognition",
    )

    assert expected in message
    assert "secret-test-value" not in message
    if status_code == 404:
        assert "gemini-3.5-flash-lite" in message
