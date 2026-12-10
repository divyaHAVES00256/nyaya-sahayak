import { create } from "zustand";

function getInitialLanguage() {
  if (typeof window === "undefined") return "english";
  try {
    const saved = window.localStorage.getItem("nyaya-language");
    if (saved === "hindi" || saved === "english") return saved;
  } catch {
    // ignore storage errors
  }
  return "english";
}

const initialLanguage = getInitialLanguage();

const useAccessibilityStore = create((set) => ({
  fontSize:     "normal",
  highContrast: false,
  ttsEnabled:   true,
  ttsSpeed:     1.0,
  ttsVoiceLang: initialLanguage === "english" ? "en-IN" : "hi-IN",
  language:     initialLanguage,
  darkMode:     false,

  setFontSize:       (size)  => set({ fontSize: size }),
  toggleHighContrast: ()     => set((state) => ({ highContrast: !state.highContrast })),
  toggleTTS:          ()     => set((state) => ({ ttsEnabled:   !state.ttsEnabled   })),
  setTTSSpeed:       (speed) => set({ ttsSpeed: speed }),
  toggleDarkMode:     ()     => set((state) => ({ darkMode:     !state.darkMode     })),

  setLanguage: (lang) => {
    const langMap = {
      hindi:    "hi-IN",
      english:  "en-IN",
      hinglish: "hi-IN",
    };
    try {
      window.localStorage.setItem("nyaya-language", lang);
    } catch {
      // ignore storage errors
    }
    set({ language: lang, ttsVoiceLang: langMap[lang] || "hi-IN" });
  },
}));

export default useAccessibilityStore;
