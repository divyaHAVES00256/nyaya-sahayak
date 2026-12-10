import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Mic, UploadCloud, Send, Sparkles, Users } from "lucide-react";
import PageShell from "../components/layout/PageShell";
import { useSTT } from "../hooks/useSTT";
import { useTTS } from "../hooks/useTTS";
import useAccessibilityStore from "../store/accessibilityStore";
import useLang from "../hooks/useLang";
import { answerLegalQuestion } from "../services/legalSearch";

const FONT_CYCLE = ["normal", "large", "xlarge"];

export default function ChatPage({
  activeTab,
  onTabChange,
  chatHistory,
  onSendMessage,
  onClearChat,
  pendingQuestion,
  onClearPendingQuestion,
}) {
  const [draft, setDraft] = useState("");
  const [assistantTyping, setAssistantTyping] = useState(false);
  const [rightTab, setRightTab] = useState("document");
  const [uploadedDocName, setUploadedDocName] = useState("");
  const chatStreamRef = useRef(null);
  const fileInputRef = useRef(null);
  const sentPendingRef = useRef("");
  const navigate = useNavigate();
  const { fontSize, setFontSize, darkMode, toggleDarkMode, ttsSpeed, setTTSSpeed } =
    useAccessibilityStore();
  const { isHindi, t } = useLang();
  const { speak, stop: stopSpeaking, isSpeaking } = useTTS();
  const {
    startListening,
    stopListening,
    isListening,
    isTranscribing,
    languageTag,
    detectedLanguage,
    clearDetectedLanguage,
    isSupported,
    errorMessage: voiceError,
  } = useSTT(setDraft);

  const visibleHistory = useMemo(
    () => chatHistory.slice(-10),
    [chatHistory]
  );

  useEffect(() => {
    const stream = chatStreamRef.current;
    if (stream) stream.scrollTop = stream.scrollHeight;
  }, [visibleHistory, assistantTyping]);

  const submitQuestion = useCallback(
    async (questionText) => {
      const trimmed = questionText.trim();
      if (!trimmed || assistantTyping) return;

      onSendMessage({ role: "user", text: trimmed });
      setDraft("");
      setAssistantTyping(true);

      try {
        // Send the voice-detected language tag (if any) and clear it for the next turn.
        const response = await answerLegalQuestion(trimmed, detectedLanguage || null);
        clearDetectedLanguage();
        const sourceText = response.sources
          .map((source) => [source.cited_act, source.cited_sections].filter(Boolean).join(", "))
          .filter((source) => source.trim() !== "" && source.trim() !== ":")
          .join("\n");
        const answerText = [
          response.answer,
          sourceText ? t(`स्रोत: ${sourceText}`, `Source: ${sourceText}`) : "",
          response.notice,
        ]
          .filter(Boolean)
          .join("\n\n");

        onSendMessage({
          role: "assistant",
          text: answerText,
        });
        // Speak the answer using the voice matching the detected response language.
        speak(answerText, response.language);
      } catch (error) {
        const isNetworkError = error instanceof TypeError;
        const errorText = isNetworkError
          ? t(
              "मैं बैकएंड सर्वर से संपर्क नहीं कर सका। सुनिश्चित करें कि वह चल रहा है, फिर पुनः प्रयास करें।",
              "I couldn't reach the backend server. Make sure it is running, then try again."
            )
          : t(
              `मैं उत्तर नहीं बना सका: ${error.message}`,
              `I couldn't generate an answer: ${error.message}`
            );
        onSendMessage({
          role: "assistant",
          text: errorText,
        });
      } finally {
        setAssistantTyping(false);
      }
    },
    [assistantTyping, clearDetectedLanguage, detectedLanguage, onSendMessage, speak, t]
  );

  useEffect(() => {
    if (pendingQuestion && sentPendingRef.current !== pendingQuestion) {
      sentPendingRef.current = pendingQuestion;
      onClearPendingQuestion?.();
      queueMicrotask(() => {
        submitQuestion(pendingQuestion);
      });
    }
  }, [pendingQuestion, onClearPendingQuestion, submitQuestion]);

  async function handleSubmit(event) {
    event.preventDefault();
    await submitQuestion(draft);
  }

  function handleFontCycle() {
    const next = FONT_CYCLE[(FONT_CYCLE.indexOf(fontSize) + 1) % FONT_CYCLE.length];
    setFontSize(next);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadedDocName(file.name);
    if (file.type.startsWith("text/") || file.name.endsWith(".txt")) {
      const reader = new FileReader();
      reader.onload = () => {
        const snippet = String(reader.result || "").slice(0, 600).trim();
        setDraft(
          (prev) =>
            prev ||
            t(
              `कृपया इस दस्तावेज़ को समझाएँ (${file.name}): ${snippet}`,
              `Please explain this document (${file.name}): ${snippet}`
            )
        );
      };
      reader.readAsText(file);
    } else {
      setDraft(
        (prev) =>
          prev ||
          t(
            `मैंने "${file.name}" अपलोड किया है। इस दस्तावेज़ पर कौन-से कानूनी कदम लागू होते हैं?`,
            `I uploaded "${file.name}". What legal steps apply to this document?`
          )
      );
    }
    event.target.value = "";
  }

  function handleEmergency() {
    const msg = t(
      "आपातकालीन कानूनी एवं सहायता हेल्पलाइन:\n" +
        "• NALSA निःशुल्क विधिक सहायता: 1516 (24x7 निःशुल्क)\n" +
        "• पुलिस / आपातकाल: 112\n" +
        "• महिला हेल्पलाइन: 1091\n" +
        "• साइबर अपराध हेल्पलाइन: 1930",
      "Emergency Legal & Support Helplines:\n" +
        "• NALSA Free Legal Aid: 1516 (24x7 Toll Free)\n" +
        "• Police / Emergency: 112\n" +
        "• Women Helpline: 1091\n" +
        "• Cyber Crime Helpline: 1930"
    );
    onSendMessage({ role: "assistant", text: msg });
    speak(msg, isHindi ? "hindi" : "english");
  }

  return (
    <PageShell showSidebar={false} activeTab={activeTab} onTabChange={onTabChange} flush>
      <div style={{ minHeight: "calc(100vh - var(--header-height, 138px))", backgroundColor: "#081327", color: "#f8fbff", padding: "24px 24px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "20px", flexWrap: "wrap", marginBottom: "24px" }}>
          <div style={{ maxWidth: 760 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 12, color: "#9fb7f2", fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase" }}>
              <Sparkles size={14} /> {t("चैट हब", "Chat Hub")}
            </div>
            <h1 style={{ margin: 0, fontSize: "32px", fontWeight: 700, lineHeight: 1.1 }}>
              {t("नमस्ते — आपकी क्या सहायता कर सकता हूँ?", "Namaste — how can I help you?")}
            </h1>
            <p style={{ margin: "16px 0 0", color: "rgba(248,251,255,0.75)", fontSize: 15, maxWidth: 680, lineHeight: 1.75 }}>
              {t(
                "भारतीय कानून के बारे में हिंदी, अंग्रेज़ी या हिंग्लिश में कुछ भी पूछें। हर उत्तर ज़ोर से सुनाया जाता है — पढ़ने की आवश्यकता नहीं।",
                "Ask anything about Indian law in Hindi, English, or Hinglish. Every answer is spoken aloud — no reading required."
              )}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleFontCycle}
              style={{
                backgroundColor: "rgba(255,255,255,0.08)",
                color: "#ffffff",
                border: "1px solid rgba(255,255,255,0.14)",
                borderRadius: 10,
                padding: "10px 16px",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              A+ {fontSize === "normal"
                ? t("बड़ा टेक्स्ट", "Large Text")
                : fontSize === "large"
                  ? t("अतिरिक्त बड़ा टेक्स्ट", "XL Text")
                  : t("सामान्य टेक्स्ट", "Normal Text")}
            </button>
            <button
              type="button"
              onClick={toggleDarkMode}
              style={{
                backgroundColor: "rgba(255,255,255,0.08)",
                color: "#ffffff",
                border: "1px solid rgba(255,255,255,0.14)",
                borderRadius: 10,
                padding: "10px 16px",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              {darkMode ? t("लाइट", "Light") : t("डार्क", "Dark")}
            </button>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.14)",
                backgroundColor: "rgba(255,255,255,0.06)",
              }}
            >
              <span style={{ fontSize: 12, color: "rgba(248,251,255,0.75)", minWidth: 60 }}>{t("बोलने की गति", "Speech rate")}</span>
              <input
                type="range"
                min="0.6"
                max="1.4"
                step="0.05"
                value={ttsSpeed}
                onChange={(e) => setTTSSpeed(parseFloat(e.target.value))}
                aria-label={t("बोलने की गति", "Speech rate")}
                style={{ width: 120 }}
              />
              <span style={{ fontSize: 12, color: "rgba(248,251,255,0.75)" }}>{ttsSpeed.toFixed(2)}x</span>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 0.85fr", gap: "22px", alignItems: "stretch" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                flex: 1,
                borderRadius: 24,
                backgroundColor: "rgba(15, 30, 61, 0.95)",
                border: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <div style={{ padding: "22px 24px 0 24px", display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
                <div style={{ fontSize: 13, color: "rgba(248,251,255,0.72)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  {t("चैट स्ट्रीम", "Chat Stream")}
                </div>
                {(assistantTyping || isTranscribing) && (
                  <div style={{ color: "#8bd2ff", fontSize: 13, padding: "6px 12px", borderRadius: 999, backgroundColor: "rgba(77, 136, 211, 0.18)" }}>
                  {isTranscribing ? t("ऑडियो ट्रांसक्राइब हो रहा है...", "Transcribing audio...") : t("FAQ खोजे जा रहे हैं...", "Searching FAQs...")}
                  </div>
                )}
              </div>

              <div
                ref={chatStreamRef}
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "18px 24px 0 24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                {visibleHistory.map((message) => (
                  <div
                    key={message.id}
                    style={{
                      alignSelf: message.role === "assistant" ? "flex-start" : "flex-end",
                      maxWidth: "82%",
                      backgroundColor: message.role === "assistant" ? "rgba(255,255,255,0.10)" : "rgba(79, 118, 255, 0.20)",
                      border: message.role === "assistant" ? "1px solid rgba(255,255,255,0.12)" : "1px solid rgba(79, 118, 255, 0.35)",
                      borderRadius: message.role === "assistant" ? "18px 18px 18px 4px" : "18px 18px 4px 18px",
                      color: "#f8fbff",
                      padding: "16px 18px",
                      boxShadow: "0 14px 40px rgba(0,0,0,0.08)",
                      lineHeight: 1.7,
                      fontSize: 15,
                    }}
                  >
                    {message.text}
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                style={{
                  display: "flex",
                  gap: "10px",
                  padding: "18px 20px 20px 20px",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  backgroundColor: "rgba(9, 18, 47, 0.84)",
                }}
              >
                <input
                  aria-label={t("कानूनी सवाल पूछें", "Ask a legal question")}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={t(
                    "अपना कानूनी सवाल लिखें...",
                    "Type your legal question here..."
                  )}
                  style={{
                    flex: 1,
                    border: "none",
                    borderRadius: 14,
                    padding: "14px 16px",
                    backgroundColor: "rgba(255,255,255,0.07)",
                    color: "#f8fbff",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
                <button
                  type="submit"
                  disabled={assistantTyping}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    backgroundColor: "#ffb300",
                    color: "#081327",
                    border: "none",
                    borderRadius: 14,
                    padding: "12px 18px",
                    fontWeight: 700,
                    cursor: assistantTyping ? "wait" : "pointer",
                    opacity: assistantTyping ? 0.7 : 1,
                  }}
                >
                  {assistantTyping ? t("खोज रहे हैं...", "Searching...") : t("भेजें", "Send")}
                  <Send size={16} aria-hidden="true" />
                </button>
              </form>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
              <button
                type="button"
                onClick={() => (isListening ? stopListening() : startListening(draft))}
                disabled={!isSupported || assistantTyping || isTranscribing}
                aria-label={
                  !isSupported
                    ? t("इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है", "Voice input is not supported in this browser")
                    : isListening
                      ? t("वॉइस इनपुट रोकें", "Stop voice input")
                      : t("वॉइस इनपुट शुरू करें", "Start voice input")
                }
                aria-pressed={isListening}
                style={{
                  ...buttonChunkStyle,
                  backgroundColor: isListening ? "rgba(255, 87, 87, 0.22)" : buttonChunkStyle.backgroundColor,
                  opacity: !isSupported || assistantTyping || isTranscribing ? 0.55 : 1,
                  cursor: !isSupported || assistantTyping || isTranscribing ? "not-allowed" : "pointer",
                }}
              >
                <Mic size={16} />
                {!isSupported
                  ? t("वॉइस उपलब्ध नहीं", "Voice Unavailable")
                  : isTranscribing
                    ? t("ट्रांसक्राइब हो रहा है...", "Transcribing...")
                    : isListening
                      ? t("रिकॉर्डिंग रोकें", "Stop Recording")
                      : t("आवाज़ से पूछें", "Ask by Voice")}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.txt"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={buttonChunkStyle}
              >
                <UploadCloud size={16} /> {t("दस्तावेज़ अपलोड करें", "Upload Doc")}
              </button>
              <button
                type="button"
                onClick={() => setRightTab("human")}
                style={buttonChunkStyle}
              >
                <Users size={16} /> {t("मानव सहायता", "Human Help")}
              </button>
            </div>
            <p
              aria-live={voiceError ? "assertive" : "polite"}
              role={voiceError ? "alert" : "status"}
              style={{
                margin: "-8px 2px 0",
                color: voiceError ? "#ffb3b3" : "rgba(248,251,255,0.65)",
                fontSize: 12,
              }}
            >
              {voiceError ||
                (isListening
                  ? t(
                      "जब तक आप रोकें नहीं दबाते, रिकॉर्डिंग चलेगी। छोटे विराम ठीक हैं; भेजने से पहले ट्रांसक्रिप्ट जाँच लें।",
                      "Recording until you press Stop. Short pauses are fine; review the transcript before sending."
                    )
                  : isTranscribing
                    ? t(
                        "Whisper large-v3 बैकएंड पर आपकी रिकॉर्डिंग को ट्रांसक्राइब कर रहा है। पहली बार मॉडल डाउनलोड हो सकता है।",
                        "Whisper large-v3 is transcribing your recording on the backend. The first run may download the model."
                      )
                    : languageTag
                      ? t(
                          `पहचाने गए ट्रांसक्रिप्ट भाषा टैग: ${languageTag.replace("+", " + ")}। भेजने से पहले ट्रांसक्रिप्ट जाँच लें।`,
                          `Detected transcript language tag(s): ${languageTag.replace("+", " + ")}. Review the transcript before sending.`
                        )
                    : isSupported
                      ? t(
                          "वॉइस इनपुट Whisper large-v3 द्वारा ट्रांसक्राइब किया जाता है। हिंदी-अंग्रेज़ी मिश्रित भाषण को दोनों भाषा टैग मिलते हैं।",
                          "Voice input is transcribed by Whisper large-v3. Hindi-English mixed-script speech receives both language tags."
                        )
                      : t(
                          "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। आप अपना सवाल टाइप कर सकते हैं।",
                          "Voice input is unavailable in this browser. You can type your question instead."
                        ))}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ borderRadius: 24, backgroundColor: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", padding: "18px" }}>
              <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
                <button
                  type="button"
                  onClick={() => setRightTab("document")}
                  style={tabButtonStyle(rightTab === "document")}
                >
                  <FileText size={16} /> {t("दस्तावेज़", "Document")}
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab("human")}
                  style={tabButtonStyle(rightTab === "human")}
                >
                  <Users size={16} /> {t("मानव सहायता", "Human Help")}
                </button>
              </div>
              {rightTab === "document" ? (
                <div style={{ color: "rgba(248,251,255,0.78)", minHeight: 220, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>
                      {t("कानूनी दस्तावेज़ अपलोड करें (PDF या छवि)।", "Upload a legal document (PDF or image).")}
                    </div>
                    <div style={{ fontSize: 13, color: "rgba(248,251,255,0.62)", lineHeight: 1.7 }}>
                      {uploadedDocName
                        ? t(
                            `संलग्न: ${uploadedDocName}। चैट बॉक्स में अपना सवाल पूछें।`,
                            `Attached: ${uploadedDocName}. Ask your question in the chat box.`
                          )
                        : t("मैं इसे पढ़कर आपके सवालों का जवाब दूँगा।", "I will read it and answer your questions.")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={panelButtonStyle}
                  >
                    {t("फ़ाइल अपलोड करें", "Upload File")}
                  </button>
                </div>
              ) : (
                <div style={{ color: "rgba(248,251,255,0.78)", minHeight: 220, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>
                      {t("प्रशिक्षित कानूनी सहायता कर्मी से सहायता लें।", "Get help from a trained legal support person.")}
                    </div>
                    <div style={{ fontSize: 13, color: "rgba(248,251,255,0.62)", lineHeight: 1.7 }}>
                      {t("अधिक जटिल सवालों के लिए मानव मार्गदर्शन से जुड़ें।", "Connect to human guidance for more complex questions.")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/legal-aid")}
                    style={panelButtonStyle}
                  >
                    {t("सहायता का अनुरोध करें", "Request Support")}
                  </button>
                </div>
              )}
            </div>

            <div style={{ borderRadius: 24, backgroundColor: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", padding: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{t("त्वरित क्रियाएँ", "Quick actions")}</div>
                <button
                  type="button"
                  onClick={() => onClearChat?.()}
                  style={{
                    border: "1px solid rgba(255,255,255,0.16)",
                    borderRadius: 10,
                    background: "transparent",
                    color: "rgba(248,251,255,0.78)",
                    padding: "8px 12px",
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  {t("साफ़ करें", "Clear")}
                </button>
              </div>
              <div style={{ display: "grid", gap: 12 }}>
                <button type="button" onClick={() => onClearChat?.()} style={panelButtonStyle}>{t("नई चैट", "New Chat")}</button>
                <button type="button" onClick={handleEmergency} style={panelButtonStyle}>{t("आपातकाल", "Emergency")}</button>
                <button
                  type="button"
                  style={{
                    ...panelButtonStyle,
                    opacity: isSpeaking ? 1 : 0.55,
                    cursor: isSpeaking ? "pointer" : "not-allowed",
                  }}
                  onClick={stopSpeaking}
                  disabled={!isSpeaking}
                >
                  {t("बोलना रोकें", "Stop Speaking")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

const buttonChunkStyle = {
  borderRadius: 16,
  padding: "14px 16px",
  backgroundColor: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "#f8fbff",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
};

const panelButtonStyle = {
  width: "100%",
  borderRadius: 16,
  padding: "14px 16px",
  backgroundColor: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "#f8fbff",
  fontWeight: 700,
  cursor: "pointer",
};

const tabButtonStyle = (active) => ({
  flex: 1,
  borderRadius: 14,
  padding: "12px 14px",
  backgroundColor: active ? "rgba(255,255,255,0.14)" : "transparent",
  color: active ? "#ffffff" : "rgba(248,251,255,0.7)",
  border: "1px solid rgba(255,255,255,0.12)",
  cursor: "pointer",
  fontSize: 13,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
});
