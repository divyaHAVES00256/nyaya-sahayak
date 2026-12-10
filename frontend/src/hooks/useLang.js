import useAccessibilityStore from "../store/accessibilityStore";

/**
 * Page language helper.
 * - `isHindi` is true when the page is in Hindi mode.
 * - `t(hindi, english)` returns the string for the active language.
 */
export default function useLang() {
  const language = useAccessibilityStore((s) => s.language);
  const setLanguage = useAccessibilityStore((s) => s.setLanguage);
  const isHindi = language === "hindi" || language === "hinglish";

  const t = (hindi, english) => (isHindi ? hindi : english);
  const toggleLanguage = () => setLanguage(isHindi ? "english" : "hindi");

  return { language, isHindi, setLanguage, toggleLanguage, t };
}
