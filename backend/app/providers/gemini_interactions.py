import base64
from typing import Any, Dict, List

from google import genai
from google.genai import types

from app.config import Settings


def build_gemini_client(settings: Settings) -> genai.Client:
    if not settings.gemini_api_key.strip():
        raise RuntimeError("GEMINI_API_KEY is not configured in backend environment variables.")
    if not settings.gemini_model.strip():
        raise RuntimeError("GEMINI_MODEL is not configured in backend environment variables.")
    return genai.Client(
        api_key=settings.gemini_api_key.strip(),
        http_options=types.HttpOptions(timeout=60_000),
    )


def image_interaction_input(
    image_bytes: bytes,
    mime_type: str,
    prompt: str,
) -> List[Dict[str, Any]]:
    return [
        {"type": "text", "text": prompt},
        {
            "type": "image",
            "data": base64.b64encode(image_bytes).decode("ascii"),
            "mime_type": mime_type,
        },
    ]


def create_text_interaction(
    client: genai.Client,
    *,
    model_name: str,
    input_content: Any,
    system_instruction: str,
    json_output: bool = False,
) -> str:
    request: Dict[str, Any] = {
        "model": model_name,
        "input": input_content,
        "system_instruction": system_instruction,
        "store": False,
    }
    if json_output:
        request["response_format"] = {
            "type": "text",
            "mime_type": "application/json",
        }

    response = client.interactions.create(**request)
    status = getattr(response, "status", None)
    if status is not None and status != "completed":
        raise RuntimeError(f"Gemini Interactions API returned status '{status}'.")
    return str(getattr(response, "output_text", None) or "")
