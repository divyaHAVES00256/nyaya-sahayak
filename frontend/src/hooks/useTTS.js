import { useState, useCallback, useEffect, useRef } from "react";
import useAccessibilityStore from "../store/accessibilityStore";

const DEVANAGARI_RE = /[\u0900-\u097F]/;

// Score voices so natural, warm Indian voices (Swara, Neerja, Google हिन्दी, etc.) rank highest.
function scoreVoice(voice, preferredPrefixes) {
  const lang = (voice.lang || "").toLowerCase();
  const name = (voice.name || "").toLowerCase();
  let score = 0;

  if (lang === preferredPrefixes[0]) score += 100;
  else if (preferredPrefixes.some((p) => lang === p || lang.startsWith(`${p}-`) || lang === p.split("-")[0])) {
    score += 70;
  } else {
    return -1;
  }

  // Strongly prefer neural/natural/Google voices over robotic legacy OS voices.
  if (name.includes("natural") || name.includes("neural") || name.includes("online") || name.includes("google")) {
    score += 35;
  }
  if (name.includes("india") || name.includes("indian") || name.includes("हिन्दी")) score += 15;

  // Give a slight preference to warmer, softer Indian voices when multiple voices exist.
  if (
    name.includes("swara") ||
    name.includes("neerja") ||
    name.includes("heera") ||
    name.includes("kalpana") ||
    name.includes("lekha")
  ) {
    score += 18;
  } else if (name.includes("madhur") || name.includes("prabhat") || name.includes("ravi") || name.includes("rishi")) {
    score += 10;
  }
  return score;
}

function pickIndianVoice(voices, resolvedLang) {
  if (!voices || voices.length === 0) return null;

  // Ordered preference lists keep an Indian accent across Hindi, Hinglish, and English.
  const preferenceOrder =
    resolvedLang === "hindi"
      ? [["hi-in", "hi"]]
      : resolvedLang === "hinglish"
        ? [["hi-in", "hi"], ["en-in"]]
        : [["en-in"], ["en-gb", "en-us", "en"]];

  for (const group of preferenceOrder) {
    let bestVoice = null;
    let bestScore = -1;
    for (const voice of voices) {
      const s = scoreVoice(voice, group);
      if (s > bestScore) {
        bestScore = s;
        bestVoice = voice;
      }
    }
    if (bestVoice) return bestVoice;
  }

  // For pure Hindi, never fall back to a non-Hindi voice; let utterance.lang="hi-IN" resolve natively.
  if (resolvedLang === "hindi") return null;

  // Last resort: check any voice with "india" in its name before browser default.
  return (
    voices.find((v) => (v.name || "").toLowerCase().includes("india")) ||
    voices.find((v) => v.default) ||
    voices[0]
  );
}

// Split long responses on sentence boundaries so Chrome speechSynthesis never cuts off mid-answer.
function splitSpeechChunks(text, maxLen = 200) {
  const parts = text
    .split(/(?<=[।.!?])\s+|\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return [text.trim()];

  const chunks = [];
  let current = "";
  for (const part of parts) {
    if (!current) {
      current = part;
    } else if (current.length + 1 + part.length <= maxLen) {
      current = `${current} ${part}`;
    } else {
      chunks.push(current);
      current = part;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const voicesRef = useRef([]);
  const speechRunIdRef = useRef(0);
  const pauseTimerRef = useRef(null);
  const { ttsEnabled, ttsSpeed } = useAccessibilityStore();

  // Chrome/Edge load speech voices asynchronously, so keep the list updated via voiceschanged.
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return undefined;

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    };
  }, []);

  const speak = useCallback(
    (text, language = null) => {
      if (!ttsEnabled || !text) return;
      if (!window.speechSynthesis) return;

      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
        pauseTimerRef.current = null;
      }
      speechRunIdRef.current += 1;
      const runId = speechRunIdRef.current;
      window.speechSynthesis.cancel();

      // Determine whether to speak using Hindi (hi-IN) or Indian English (en-IN) voice.
      const resolvedLang =
        language === "hindi" || language === "hinglish" || language === "english"
          ? language
          : DEVANAGARI_RE.test(text)
            ? "hindi"
            : "english";

      const targetLang =
        resolvedLang === "hindi" || resolvedLang === "hinglish" ? "hi-IN" : "en-IN";
      const voices = voicesRef.current.length
        ? voicesRef.current
        : window.speechSynthesis.getVoices();
      const selectedVoice = pickIndianVoice(voices, resolvedLang);
      const chunks = splitSpeechChunks(text);

      const speakChunk = (index) => {
        if (runId !== speechRunIdRef.current || index >= chunks.length) {
          if (runId === speechRunIdRef.current) setIsSpeaking(false);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = selectedVoice ? selectedVoice.lang : targetLang;
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
        // Apply a calm, soothing pace, slightly warmer pitch, and softer volume.
        utterance.rate = Math.max(0.6, Math.min(1.4, ttsSpeed * 0.94));
        utterance.pitch = 0.96;
        utterance.volume = 0.92;
        utterance.onstart = () => {
          if (runId === speechRunIdRef.current) setIsSpeaking(true);
        };
        utterance.onend = () => {
          if (runId !== speechRunIdRef.current) return;
          // Add a brief natural breathing pause between sentences instead of rushing.
          pauseTimerRef.current = setTimeout(() => {
            if (runId === speechRunIdRef.current) speakChunk(index + 1);
          }, 120);
        };
        utterance.onerror = () => {
          if (runId === speechRunIdRef.current) setIsSpeaking(false);
        };
        window.speechSynthesis.speak(utterance);
      };

      speakChunk(0);
    },
    [ttsEnabled, ttsSpeed]
  );

  const stop = useCallback(() => {
    speechRunIdRef.current += 1;
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return { speak, stop, isSpeaking };
}
