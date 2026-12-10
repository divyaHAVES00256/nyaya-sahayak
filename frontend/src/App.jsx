// src/App.jsx
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import useAccessibilityStore from "./store/accessibilityStore";
import SkipToContent from "./components/accessibility/SkipToContent";
import Dashboard from "./pages/Dashboard";
import LegalAidPage from "./pages/LegalAid";
import HelpPage from "./pages/HelpPage";
import DocumentsPage from "./pages/DocumentsPage";
import TopicDetailPage from "./pages/TopicDetailPage";
import ChatPage from "./pages/ChatPage";
import EmergencyPage from "./pages/EmergencyPage";

const fontSizeClassMap = {
  normal: "text-base",
  large: "text-lg",
  xlarge: "text-xl",
};

function AppContent() {
  const { fontSize, highContrast, darkMode, language } = useAccessibilityStore();
  const isHindi = language === "hindi" || language === "hinglish";
  const greeting = isHindi
    ? "नमस्ते! मैं आपके कानूनी सवाल का जवाब खोजने में मदद कर सकता हूँ। बताइए, मैं कैसे सहायता करूँ?"
    : "Hello! I can search the FAQ collection for a relevant legal information entry. How can I help?";
  const location = useLocation();
  const navigate = useNavigate();
  const [chatHistory, setChatHistory] = useState([
    { id: 1, role: "assistant", text: greeting },
  ]);

  const activeTab = location.pathname.startsWith("/legal-aid")
    ? "legal"
    : location.pathname.startsWith("/documents")
      ? "documents"
      : location.pathname.startsWith("/emergency")
        ? "emergency"
        : location.pathname.startsWith("/help")
          ? "help"
          : "home";

  const handleTabChange = (tabId) => {
    const targetMap = {
      home: "/",
      legal: "/legal-aid",
      documents: "/documents",
      help: "/help",
      emergency: "/emergency",
    };
    navigate(targetMap[tabId] || "/");
  };

  const handleStartChat = () => {
    navigate("/chat");
  };

  const [pendingQuestion, setPendingQuestion] = useState("");

  const addChatMessage = (message) => {
    setChatHistory((prev) => [...prev, { ...message, id: Date.now() + Math.random() }]);
  };

  const clearChat = () => {
    setChatHistory([
      { id: 1, role: "assistant", text: greeting },
    ]);
  };

  const handleQuickAsk = (question) => {
    setPendingQuestion(question);
    navigate("/chat");
  };

  useEffect(() => {
    const body = document.body;
    body.classList.remove("text-base", "text-lg", "text-xl");
    body.classList.add(fontSizeClassMap[fontSize] || "text-base");
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.lang = isHindi ? "hi" : "en";
    setChatHistory((prev) =>
      prev.map((message) =>
        message.id === 1 && message.role === "assistant"
          ? { ...message, text: greeting }
          : message
      )
    );
  }, [isHindi, greeting]);

  useEffect(() => {
    const body = document.body;
    if (highContrast || darkMode) {
      body.classList.add("high-contrast");
    } else {
      body.classList.remove("high-contrast");
    }
  }, [highContrast, darkMode]);

  return (
    <>
      <SkipToContent />
      <Routes>
        <Route path="/" element={<Dashboard activeTab={activeTab} onTabChange={handleTabChange} onStartChat={handleStartChat} onQuickAsk={handleQuickAsk} />} />
        <Route path="/legal-aid" element={<LegalAidPage activeTab={activeTab} onTabChange={handleTabChange} />} />
        <Route path="/documents" element={<DocumentsPage activeTab={activeTab} onTabChange={handleTabChange} />} />
        <Route path="/topics/:topicId" element={<TopicDetailPage activeTab={activeTab} onTabChange={handleTabChange} onQuickAsk={handleQuickAsk} />} />
        <Route path="/help" element={<HelpPage activeTab={activeTab} onTabChange={handleTabChange} />} />
        <Route path="/emergency" element={<EmergencyPage activeTab={activeTab} onTabChange={handleTabChange} />} />
        <Route path="/chat" element={<ChatPage activeTab={activeTab} onTabChange={handleTabChange} chatHistory={chatHistory} onSendMessage={addChatMessage} onClearChat={clearChat} pendingQuestion={pendingQuestion} onClearPendingQuestion={() => setPendingQuestion("")} />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}