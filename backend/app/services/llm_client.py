import json
import re
from functools import lru_cache

from groq import Groq

from app.config import get_settings


@lru_cache
def get_client() -> Groq:
    settings = get_settings()
    if not settings.groq_api_key:
        raise RuntimeError(
            "GROQ_API_KEY is not set. Copy backend/.env.example to backend/.env "
            "and add your key from https://console.groq.com"
        )
    try:
        return Groq(api_key=settings.groq_api_key)
    except Exception as exc:
        raise RuntimeError(f"Failed to initialize Groq client: {exc}") from exc


def chat(prompt: str, *, system: str | None = None, json_mode: bool = False) -> str:
    """Single call wrapper around Groq chat completions."""
    settings = get_settings()
    try:
        client = get_client()
    except RuntimeError as exc:
        raise RuntimeError(str(exc)) from exc

    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})

    kwargs = {}
    if json_mode:
        kwargs["response_format"] = {"type": "json_object"}

    try:
        response = client.chat.completions.create(
            model=settings.groq_model,
            messages=messages,
            **kwargs,
        )
        return response.choices[0].message.content.strip()
    except Exception as exc:
        raise RuntimeError(f"Groq request failed: {exc}") from exc


def chat_json_list(prompt: str, *, key: str = "items") -> list[str]:
    """
    Ask the model for a JSON object like {"items": ["a", "b"]} and parse it safely.
    Replaces the old `eval()` based skill extraction, which was a code-injection risk.
    Falls back to regex extraction if the model doesn't return valid JSON.
    """
    system = (
        "You return ONLY valid JSON. No markdown, no code fences, no explanation. "
        f'The JSON must be a single object of the form {{"{key}": ["item1", "item2", ...]}}.'
    )
    raw = chat(prompt, system=system, json_mode=True)

    try:
        data = json.loads(raw)
        items = data.get(key, [])
        if isinstance(items, list):
            return [str(i).strip() for i in items if str(i).strip()]
    except (json.JSONDecodeError, AttributeError):
        pass

    # Fallback: pull anything that looks like a quoted string out of the response
    matches = re.findall(r'"([^"]{1,60})"', raw)
    return [m.strip() for m in matches if m.strip()][:50]
