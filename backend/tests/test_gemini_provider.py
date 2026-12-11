from types import SimpleNamespace
from unittest.mock import patch

from app.providers.gemini_vision_ocr import GeminiVisionOcrProvider
from app.providers.gemini_utils import format_gemini_error


def test_gemini_generate_content_receives_uploaded_image_bytes(isolated_env):
    _, _, settings = isolated_env
    settings.gemini_api_key = "test-key-not-real"
    settings.gemini_model = "gemini-2.5-flash"
    image_bytes = b"\x89PNG\r\n\x1a\nactual-upload-bytes"
    captured = {}

    def generate_content(**kwargs):
        captured.update(kwargs)
        return SimpleNamespace(text='{"extracted_text": ""}')

    fake_client = SimpleNamespace(
        models=SimpleNamespace(generate_content=generate_content)
    )
    provider = GeminiVisionOcrProvider(settings)

    with patch("app.providers.gemini_vision_ocr.genai.Client", return_value=fake_client):
        provider._call_vision_model(
            image_bytes=image_bytes,
            mime_type="image/png",
            prompt="Read visible characters.",
            model_name="gemini-2.5-flash",
        )

    sent_image = captured["contents"][0]
    assert sent_image.inline_data.data == image_bytes
    assert sent_image.inline_data.mime_type == "image/png"
    assert captured["model"] == "gemini-2.5-flash"
    assert captured["contents"][1] == "Read visible characters."


def test_invalid_api_key_error_is_clear_and_does_not_echo_secret():
    class InvalidKeyError(Exception):
        code = 400
        message = "API key not valid: secret-test-value"

    message = format_gemini_error(
        InvalidKeyError("API key not valid: secret-test-value"),
        "gemini-2.5-flash",
        "secret-test-value",
        "Gemini recognition",
    )
    assert "Check the backend GEMINI_API_KEY" in message
    assert "secret-test-value" not in message
