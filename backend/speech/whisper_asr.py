"""Instant speech-to-text transcription via Groq."""

import base64
import json
import os
import re
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv

from backend.language import (
    URDU_ARABIC_RE,
    detect_text_language,
    language_tags_for,
    normalize_language_code,
)


GROQ_WHISPER_URL = "https://api.groq.com/openai/v1/audio/transcriptions"
GROQ_WHISPER_MODEL = "whisper-large-v3"
BACKEND_ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
DEVANAGARI_RE = re.compile(r"[\u0900-\u097f]")
LATIN_RE = re.compile(r"[A-Za-z]")


class SpeechTranscriptionError(RuntimeError):
    """Raised when Groq speech transcription fails or detects no speech."""


class WhisperTranscriber:
    """Transcribe uploaded audio using Groq's whisper-large-v3-turbo."""

    def __init__(
        self,
        model: Any | None = None,
        groq_api_key: str | None = None,
    ) -> None:
        # Allow injecting a fake model in unit tests.
        self._model = model
        if groq_api_key is None and model is None:
            load_dotenv(BACKEND_ENV_PATH)
            groq_api_key = os.getenv("GROQ_API_KEY", "").strip() or None
        self._groq_api_key = groq_api_key
        # Load Gemini key alongside Groq so Gemini can handle Hindi/Hinglish/English audio accurately.
        self._gemini_api_key = (
            os.getenv("GEMINI_API_KEY", "").strip() or None
            if model is None
            else None
        )

    def transcribe(self, audio_bytes: bytes) -> dict[str, str | float | list[str] | bool]:
        """Transcribe audio via Groq and identify Hindi/English script tags."""
        if not audio_bytes:
            raise SpeechTranscriptionError("The uploaded audio file is empty.")

        if self._model is not None:
            segments, info = self._model.transcribe(
                audio_bytes,
                beam_size=5,
                vad_filter=True,
            )
            text = " ".join(
                segment.text.strip()
                for segment in segments
                if segment.text.strip()
            ).strip()
            if not text:
                raise SpeechTranscriptionError(
                    "No speech was detected. Try a clearer or longer recording."
                )
            language_tags = self._language_tags(info.language, text)
            return {
                "text": text,
                "detected_language": info.language,
                "language_tags": language_tags,
                "is_code_mixed": "hi" in language_tags and "en" in language_tags,
                "language_probability": float(info.language_probability),
            }

        # Prefer Gemini when available because it separates Hindi (Devanagari), Hinglish, and English natively.
        if self._gemini_api_key:
            try:
                return self._transcribe_gemini(audio_bytes)
            except SpeechTranscriptionError:
                if not self._groq_api_key:
                    raise
        if not self._groq_api_key:
            raise SpeechTranscriptionError(
                "Neither GEMINI_API_KEY nor GROQ_API_KEY is configured in backend/.env."
            )
        return self._transcribe_groq(audio_bytes)

    def _transcribe_gemini(
        self,
        audio_bytes: bytes,
    ) -> dict[str, str | float | list[str] | bool]:
        """Transcribe Hindi, Hinglish, and English audio using Gemini."""
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"gemini-2.5-flash:generateContent?key={self._gemini_api_key}"
        )
        # Ask Gemini to transcribe and tag whether the speech is Hindi, English, or Hinglish.
        body = {
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {
                            "text": (
                                "Transcribe this audio verbatim. The speaker has an Indian accent "
                                "and may use Hindi, Hinglish (Hindi mixed with English), or Indian English "
                                "(for example about Indian law, RTI, FIR, etc.). "
                                "NEVER use Urdu or Arabic script. Use Devanagari script for Hindi, "
                                "and Latin/English script for Hinglish and English. "
                                "Return a JSON object with two keys: "
                                "\"text\" (the exact transcription) and "
                                "\"language\" (one of \"hindi\", \"english\", or \"hinglish\")."
                            )
                        },
                        {
                            "inlineData": {
                                "mimeType": "audio/webm",
                                "data": base64.b64encode(audio_bytes).decode("ascii"),
                            }
                        },
                    ],
                }
            ],
            "generationConfig": {
                "temperature": 0.0,
                "maxOutputTokens": 512,
                "responseMimeType": "application/json",
            },
        }
        try:
            response = httpx.post(url, json=body, timeout=30.0)
            response.raise_for_status()
            payload = response.json()
        except (httpx.HTTPError, json.JSONDecodeError) as error:
            raise SpeechTranscriptionError(f"Gemini transcription failed: {error}") from error

        candidates = payload.get("candidates") or []
        parts = (
            candidates[0].get("content", {}).get("parts", [])
            if candidates
            else []
        )
        raw_output = "".join(str(p.get("text", "")) for p in parts if isinstance(p, dict)).strip()
        if not raw_output:
            raise SpeechTranscriptionError(
                "No speech was detected. Try a clearer or longer recording."
            )

        # Parse the structured JSON tag; fall back to text-based detection if needed.
        text = raw_output
        model_language: str | None = None
        try:
            parsed = json.loads(raw_output)
            if isinstance(parsed, dict) and isinstance(parsed.get("text"), str):
                text = parsed["text"].strip()
                model_language = normalize_language_code(parsed.get("language"))
        except json.JSONDecodeError:
            pass

        if not text:
            raise SpeechTranscriptionError(
                "No speech was detected. Try a clearer or longer recording."
            )
        if URDU_ARABIC_RE.search(text):
            raise SpeechTranscriptionError(
                "Transcription returned unsupported script instead of Hindi Devanagari or English."
            )

        detected_language = detect_text_language(text, explicit_language=model_language)
        language_tags, is_code_mixed = language_tags_for(detected_language, text)
        return {
            "text": text,
            "detected_language": detected_language,
            "language_tags": language_tags,
            "is_code_mixed": is_code_mixed,
            "language_probability": 1.0,
        }

    def _request_groq(self, audio_bytes: bytes, force_hindi: bool = False) -> dict[str, Any]:
        """Send audio to Groq Whisper; force language='hi' with a Devanagari prompt when retrying Urdu."""
        data = {
            "model": GROQ_WHISPER_MODEL,
            "temperature": "0",
            "response_format": "verbose_json",
            "prompt": (
                "भारतीय कानून, आरटीआई, एफआईआर के बारे में हिंदी में सवाल।"
                if force_hindi
                else "Indian legal question in Hindi or English."
            ),
        }
        if force_hindi:
            data["language"] = "hi"

        response = httpx.post(
            GROQ_WHISPER_URL,
            headers={"Authorization": f"Bearer {self._groq_api_key}"},
            files={"file": ("audio.webm", audio_bytes, "audio/webm")},
            data=data,
            timeout=30.0,
        )
        response.raise_for_status()
        return response.json()

    def _transcribe_groq(
        self,
        audio_bytes: bytes,
    ) -> dict[str, str | float | list[str] | bool]:
        """Transcribe audio instantaneously using Groq's whisper-large-v3."""
        try:
            payload = self._request_groq(audio_bytes, force_hindi=False)
            text = str(payload.get("text", "")).strip()
            raw_lang = str(payload.get("language") or "").strip().casefold()

            # Whisper often mislabels Hindi as Urdu/Arabic script; retry with language='hi' for Devanagari.
            if (
                raw_lang in {"ur", "urdu", "ar", "arabic", "pa", "sd", "fa"}
                or URDU_ARABIC_RE.search(text)
            ):
                payload = self._request_groq(audio_bytes, force_hindi=True)
                text = str(payload.get("text", "")).strip()
        except (httpx.HTTPError, json.JSONDecodeError) as error:
            raise SpeechTranscriptionError(f"Groq transcription failed: {error}") from error

        if not text:
            raise SpeechTranscriptionError(
                "No speech was detected. Try a clearer or longer recording."
            )
        # Classify Hindi, English, or code-switched Hinglish from the transcript text.
        detected_language = detect_text_language(text)
        language_tags, is_code_mixed = language_tags_for(detected_language, text)
        return {
            "text": text,
            "detected_language": detected_language,
            "language_tags": language_tags,
            "is_code_mixed": is_code_mixed,
            "language_probability": 1.0,
        }

    @staticmethod
    def _language_tags(detected_language: str, text: str) -> list[str]:
        """Tag mixed Devanagari and Latin text as Hindi-English code switching."""
        has_hindi_script = bool(DEVANAGARI_RE.search(text))
        has_latin_script = bool(LATIN_RE.search(text))
        if has_hindi_script and has_latin_script:
            return ["hi", "en"]
        if detected_language in {"hi", "en"}:
            return [detected_language]
        return [detected_language]
