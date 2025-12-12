# backend/angel/ollama.py
from __future__ import annotations

import os
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# Env-configurable; defaults match your setup
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3:8b-instruct-q4_0")

def build_prompt(sequence: str, mood: str | None = None) -> str:
    """Build a positive and spiritual prompt for Angel AI."""
    type_desc = "mirror hour" if ":" in sequence else "angel number"
    mood_text = f" with a {mood} mood" if mood else ""
    return (
        "You are Angel AI, a gentle celestial guide.\n"
        f"Interpret this {type_desc} {sequence}{mood_text} in a kind, uplifting, spiritual tone.\n"
        "Explain its symbolism, guidance, and end with one affirmation in quotes.\n"
        "Max 180 words."
    )

def _session() -> requests.Session:
    s = requests.Session()
    retry = Retry(
        total=2,           # quick retries for transient issues
        connect=2,
        read=2,
        backoff_factor=0.5,
        status_forcelist=(502, 503, 504),
        allowed_methods=["POST"],
        raise_on_status=False,
    )
    s.mount("http://", HTTPAdapter(max_retries=retry))
    s.mount("https://", HTTPAdapter(max_retries=retry))
    return s

def generate(
    prompt: str,
    *,
    options: dict | None = None,
    timeout: tuple[int, int] = (5, 180),  # (connect, read)
) -> str:
    """
    Call Ollama /api/generate with sensible defaults for a laptop.
    Returns the text response or '' on empty.
    Raises for non-2xx; let caller catch ReadTimeout/ConnectionError.
    """
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
        # keep the model AOT loaded for a bit to avoid cold-start delays
        "keep_alive": "10m",
        "options": {
            # Lighter settings → faster, less RAM
            "num_ctx": 512,       # reduce context window
            "num_predict": 256,   # cap output length
            "temperature": 0.8,
            **(options or {}),
        },
    }
    url = f"{OLLAMA_HOST}/api/generate"
    r = _session().post(url, json=payload, timeout=timeout)
    r.raise_for_status()
    data = r.json()
    return (data.get("response") or "").strip()
