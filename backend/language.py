"""Shared language detection and prompt-instruction helpers for Hindi, English, and Hinglish."""

import re
from typing import Literal

SupportedLanguage = Literal["hindi", "english", "hinglish"]
SUPPORTED_LANGUAGES: tuple[SupportedLanguage, ...] = ("hindi", "english", "hinglish")

DEVANAGARI_RE = re.compile(r"[\u0900-\u097f]")
URDU_ARABIC_RE = re.compile(r"[\u0600-\u06ff]")
LATIN_WORD_RE = re.compile(r"\b[A-Za-z]{2,}\b")

# Unambiguous Romanized Hindi words: 1 match strongly indicates Hinglish.
# Keep English words ("the", "fir", "par", "pe", "mere", "hum", "me") OUT of this set.
STRONG_HINGLISH_MARKERS = {
    "kya", "kaise", "kese", "kesa", "kesi", "kab", "kahan", "kyun", "kyon", "kyu",
    "kyunki", "kyoki", "kaun", "kitna", "kitne",
    "hai", "hain", "hoga", "hogi", "honge", "hota", "hoti", "hote", "tha", "thi",
    "kare", "karen", "karna", "karni", "karne", "karo", "karte", "karti", "kiya",
    "krna", "krni", "krne", "kro", "krte", "krwa", "karwa", "karwana",
    "sakta", "sakti", "sakte", "dijiye", "btao", "btaye",
    "mujhe", "mera", "meri", "aap", "aapko", "unka", "unki",
    "uska", "uski", "iske", "iski", "apna", "apni", "apne", "hamara", "humara",
    "nahi", "nahin", "chahiye", "chaiye", "chahie", "milega", "milegi", "milta", "milti",
    "batao", "bataiye", "bataye", "samjhao", "samjhaiye",
    "kanoon", "adhikar", "shikayat", "vakil", "adalat", "sarkar", "sarkari",
    "yojana", "madad", "zaroori", "agar", "lekin", "magar", "aur", "bhi", "toh",
    "phir", "baad", "pehle", "abhi", "yahan", "wahan", "yaha", "waha",
    "saath", "liye", "bina", "baare", "mein", "wala", "wali", "wale",
    "jankari", "jaankari", "likhwana", "bharna", "paise", "kiraya", "makaan",
    "zameen", "naukri", "shadi", "talaq", "grahak",
}

# Short Romanized Hindi postpositions/words: require 2+ hits so English text is never misclassified.
WEAK_HINGLISH_MARKERS = {
    "ka", "ki", "ke", "ko", "se", "kar", "dena", "lena", "kuch", "koi",
    "tum", "mere", "sab", "tak", "bata", "hum",
}


def normalize_language_code(value: str | None) -> SupportedLanguage | None:
    """Map short codes or aliases (e.g. 'hi', 'hi+en') to a supported language."""
    if not value:
        return None
    cleaned = value.strip().casefold()
    if cleaned in SUPPORTED_LANGUAGES:
        return cleaned  # type: ignore[return-value]
    if cleaned in {"hi", "hin", "hindi"}:
        return "hindi"
    if cleaned in {"en", "eng", "english"}:
        return "english"
    if "+" in cleaned or cleaned in {"hi-en", "hi_en", "mixed", "code-mixed"}:
        return "hinglish"
    return None


def detect_text_language(
    text: str,
    explicit_language: str | None = None,
) -> SupportedLanguage:
    """Detect whether a query is Hindi, English, or Hinglish."""
    # Explicit user request inside the question (e.g. "answer in English") takes priority.
    lowered = text.casefold()
    if re.search(r"\b(?:in|answer in|reply in)\s+english\b", lowered):
        return "english"
    if re.search(r"\b(?:in|answer in|reply in)\s+hinglish\b", lowered):
        return "hinglish"
    if re.search(r"\b(?:in|answer in|reply in)\s+hindi\b", lowered):
        return "hindi"

    has_devanagari = bool(DEVANAGARI_RE.search(text))
    latin_words = [w.casefold() for w in LATIN_WORD_RE.findall(text)]

    # Check strong/weak Romanized Hindi markers in Latin text.
    strong_hits = sum(1 for word in latin_words if word in STRONG_HINGLISH_MARKERS)
    weak_hits = sum(1 for word in latin_words if word in WEAK_HINGLISH_MARKERS)
    has_hinglish_markers = strong_hits >= 1 or weak_hits >= 2

    # If the STT model supplied an explicit language tag, trust it unless text clearly disagrees.
    normalized = normalize_language_code(explicit_language)
    if normalized is not None:
        if normalized == "english" and has_hinglish_markers:
            return "hinglish"
        if normalized == "english" and has_devanagari:
            return "hindi"
        return normalized

    if has_devanagari:
        # Allow a couple of English legal acronyms (like RTI, FIR) inside pure Hindi.
        non_acronym_latin = [w for w in latin_words if len(w) > 3]
        if len(non_acronym_latin) >= 3:
            return "hinglish"
        return "hindi"

    if has_hinglish_markers:
        return "hinglish"

    return "english"


def language_instruction(target_language: SupportedLanguage) -> str:
    """Return a strict generation instruction for the chosen response language."""
    if target_language == "hindi":
        return (
            "You MUST reply strictly in Hindi using Devanagari script (हिंदी). "
            "Do NOT reply in English, do NOT use Romanized Hindi, and NEVER use Urdu/Arabic script."
        )
    if target_language == "hinglish":
        return (
            "You MUST reply in easy Hinglish (Hindi sentences written in English/Latin "
            "letters mixed with common English legal words, for example: "
            "'Aap Section 6 ke tahat RTI file kar sakte hain'). "
            "Do NOT reply in pure English and do NOT use Devanagari or Urdu script."
        )
    return (
        "You MUST reply strictly in clear, simple English only. "
        "Do NOT use Hindi, Devanagari, or Urdu script."
    )


def language_tags_for(
    target_language: SupportedLanguage,
    text: str = "",
) -> tuple[list[str], bool]:
    """Return (language_tags, is_code_mixed) for API and frontend metadata."""
    has_devanagari = bool(DEVANAGARI_RE.search(text))
    has_latin = bool(LATIN_WORD_RE.search(text))
    if target_language == "hinglish" or (has_devanagari and has_latin):
        return ["hi", "en"], True
    if target_language == "hindi":
        return ["hi"], False
    return ["en"], False
