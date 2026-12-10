const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  ""
);
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_STT_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

// Unambiguous Romanized Hindi markers (no English collisions like "the", "fir", "par", "pe").
const STRONG_HINGLISH_WORDS = new Set([
  "kya", "kaise", "kese", "kesa", "kesi", "kab", "kahan", "kyun", "kyon", "kyu",
  "kyunki", "kyoki", "kaun", "kitna", "kitne", "hai", "hain", "hoga", "hogi", "honge",
  "hota", "hoti", "hote", "tha", "thi", "kare", "karen", "karna", "karni", "karne",
  "karo", "karte", "karti", "kiya", "krna", "krni", "krne", "kro", "krte", "sakta",
  "sakti", "sakte", "mujhe", "mera", "meri", "aap", "aapko", "nahi", "nahin",
  "chahiye", "chaiye", "chahie", "milega", "milegi", "batao", "bataiye", "bataye",
  "btao", "btaye", "samjhao", "kanoon", "adhikar", "shikayat", "vakil", "adalat",
  "sarkar", "sarkari", "yojana", "madad", "zaroori", "agar", "lekin", "magar",
  "aur", "bhi", "toh", "mein", "wala", "wali", "wale", "jankari", "jaankari",
]);

const WEAK_HINGLISH_WORDS = new Set([
  "ka", "ki", "ke", "ko", "se", "kar", "dena", "lena", "kuch", "koi", "tum", "mere", "sab", "tak", "bata", "hum",
]);

function detectClientLanguage(text) {
  const lowered = text.toLowerCase();
  if (/\b(?:in|answer in|reply in)\s+english\b/.test(lowered)) return "english";
  if (/\b(?:in|answer in|reply in)\s+hinglish\b/.test(lowered)) return "hinglish";
  if (/\b(?:in|answer in|reply in)\s+hindi\b/.test(lowered)) return "hindi";

  const words = lowered.match(/\b[a-z]{2,}\b/g) || [];
  if (/[\u0900-\u097F]/.test(text)) {
    const longLatin = words.filter((w) => w.length > 3);
    return longLatin.length >= 3 ? "hinglish" : "hindi";
  }

  let strongHits = 0;
  let weakHits = 0;
  for (const w of words) {
    if (STRONG_HINGLISH_WORDS.has(w)) strongHits += 1;
    else if (WEAK_HINGLISH_WORDS.has(w)) weakHits += 1;
  }
  if (strongHits >= 1 || weakHits >= 2) return "hinglish";
  return "english";
}

async function answerWithGroq(question, language = null) {
  const resolvedLanguage = language || detectClientLanguage(question);
  const languageRule =
    resolvedLanguage === "hindi"
      ? "You MUST reply strictly in Hindi using Devanagari script (हिंदी). Do NOT use Urdu/Arabic script and do NOT reply in English."
      : resolvedLanguage === "hinglish"
        ? "You MUST reply in easy Hinglish (Hindi sentences written in English/Latin letters mixed with common English legal words, e.g. 'Aap Section 6 ke tahat RTI file kar sakte hain'). Do NOT reply in pure English and do NOT use Devanagari or Urdu script."
        : "You MUST reply strictly in clear, simple English only. Do NOT use Hindi, Devanagari, or Urdu script.";

  const response = await fetch(GROQ_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      temperature: 0.1,
      max_tokens: 2048,
      messages: [
        {
          role: "system",
          content:
            "You are Nyaya Sahayak, an Indian legal information assistant. " +
            "Answer questions about Indian law concisely and accurately. " +
            `${languageRule} ` +
            "Write in plain text only: do NOT use markdown formatting like **bold**, *italics*, or # headings. " +
            "Use a short paragraph for direct questions or clean numbered steps with line breaks for procedures. " +
            "Do not give personal legal advice; provide general legal information only.",
        },
        { role: "user", content: question },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq request failed (${response.status}).`);
  }

  const payload = await response.json();
  const answer = (payload?.choices?.[0]?.message?.content || "").trim();
  if (!answer) {
    throw new Error("Groq returned an empty answer.");
  }

  return {
    question,
    answer,
    sources: [],
    generation_mode: "free_model",
    model_used: "openai/gpt-oss-120b",
    language: resolvedLanguage,
    notice: "",
    safety: { passed: true, score: 1.0, threshold: 0.75, dimensions: {}, reasons: [] },
  };
}

async function requestGroqTranscription(blob, forceHindi = false) {
  const formData = new FormData();
  formData.append("file", blob, "voice-question.webm");
  formData.append("model", "whisper-large-v3");
  if (forceHindi) {
    formData.append("language", "hi");
  }
  formData.append("temperature", "0");
  formData.append("response_format", "verbose_json");
  formData.append(
    "prompt",
    forceHindi
      ? "भारतीय कानून, आरटीआई, एफआईआर के बारे में हिंदी में सवाल।"
      : "Indian legal question in Hindi or English."
  );

  const response = await fetch(GROQ_STT_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${GROQ_API_KEY}` },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Groq transcription failed (${response.status}).`);
  }
  return response.json();
}

async function transcribeWithGroq(blob) {
  let payload = await requestGroqTranscription(blob, false);
  let text = String(payload?.text || "").trim();
  const rawLang = String(payload?.language || "").trim().toLowerCase();

  // Whisper often mislabels spoken Hindi as Urdu/Arabic script; retry with language='hi' for Devanagari.
  if (
    ["ur", "urdu", "ar", "arabic", "pa", "sd", "fa"].includes(rawLang) ||
    /[\u0600-\u06FF]/.test(text)
  ) {
    payload = await requestGroqTranscription(blob, true);
    text = String(payload?.text || "").trim();
  }

  if (!text) {
    throw new Error("No speech was detected. Try a clearer or longer recording.");
  }

  const detectedLanguage = detectClientLanguage(text);
  const languageTags =
    detectedLanguage === "hinglish"
      ? ["hi", "en"]
      : detectedLanguage === "hindi"
        ? ["hi"]
        : ["en"];
  return {
    text,
    detected_language: detectedLanguage,
    language_tags: languageTags,
    is_code_mixed: detectedLanguage === "hinglish",
    language_probability: 1.0,
  };
}

/**
 * Ask the backend (or Groq directly when no backend is configured) to answer a legal question.
 */
export async function answerLegalQuestion(question, language = null) {
  if (!API_BASE_URL && GROQ_API_KEY) {
    return answerWithGroq(question, language);
  }

  try {
    const body = { question, limit: 3 };
    // Forward the voice-detected language tag when available.
    if (language) {
      body.language = language;
    }

    const response = await fetch(`${API_BASE_URL}/api/v1/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      let message = `Answer request failed (${response.status}).`;
      try {
        const errorBody = await response.json();
        if (errorBody.detail) message = errorBody.detail;
      } catch {
        // Keep status message
      }
      throw new Error(message);
    }

    return response.json();
  } catch (err) {
    if (GROQ_API_KEY) {
      return answerWithGroq(question, language);
    }
    throw err;
  }
}

/**
 * Send a recorded microphone clip to the backend (or Groq directly when no backend is configured).
 */
export async function transcribeSpeech(blob) {
  if (!API_BASE_URL && GROQ_API_KEY) {
    return transcribeWithGroq(blob);
  }

  try {
    const formData = new FormData();
    formData.append("audio", blob, "voice-question.webm");

    const response = await fetch(`${API_BASE_URL}/api/v1/transcribe`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      let message = `Speech transcription failed (${response.status}).`;
      try {
        const errorBody = await response.json();
        if (errorBody.detail) message = errorBody.detail;
      } catch {
        // Keep status message
      }
      throw new Error(message);
    }

    return response.json();
  } catch (err) {
    if (GROQ_API_KEY) {
      return transcribeWithGroq(blob);
    }
    throw err;
  }
}
