import { useEffect } from "react";
import { Accessibility, BadgeCheck, FileText, MessageCircle, PhoneCall, Scale, ShieldCheck, UserCheck, Star, FolderCheck } from "lucide-react";
import PageShell from "../components/layout/PageShell";
import GovButton from "../components/ui/GovButton";
import GovCard from "../components/ui/GovCard";
import { useTTS } from "../hooks/useTTS";
import useLang from "../hooks/useLang";

const serviceCards = [
  {
    title: "Free legal guidance",
    titleHi: "निःशुल्क विधिक मार्गदर्शन",
    subtitle: "Help in Hindi, English, or Hinglish",
    subtitleHi: "हिंदी, अंग्रेज़ी या हिंग्लिश में सहायता",
    text: "Receive plain-language advice for everyday legal questions, document drafting, and safe next steps.",
    textHi: "रोज़मर्रा के कानूनी सवालों, दस्तावेज़ प्रारूपण और सुरक्षित अगले कदमों के लिए सरल भाषा में सलाह पाएं।",
    icon: Scale,
    accent: "#0b3d91",
  },
  {
    title: "Emergency support",
    titleHi: "आपातकालीन सहायता",
    subtitle: "Quick helpline access",
    subtitleHi: "त्वरित हेल्पलाइन पहुँच",
    text: "Reach the national legal services helpline for urgent support and direction to the nearest aid centre.",
    textHi: "तत्काल सहायता और निकटतम सहायता केंद्र के निर्देश के लिए राष्ट्रीय विधिक सेवा हेल्पलाइन से संपर्क करें।",
    icon: PhoneCall,
    accent: "#d97706",
  },
  {
    title: "Document assistance",
    titleHi: "दस्तावेज़ सहायता",
    subtitle: "Access ready-to-use forms",
    subtitleHi: "उपयोग के लिए तैयार फ़ॉर्म",
    text: "Find guided templates for RTI applications, notices, complaints, and government forms.",
    textHi: "RTI आवेदन, नोटिस, शिकायत और सरकारी फ़ॉर्म के लिए मार्गदर्शित टेम्पलेट पाएं।",
    icon: FileText,
    accent: "#0f766e",
  },
];

const accessibilitySupport = [
  {
    title: "Women and girls",
    titleHi: "महिलाएं और बालिकाएं",
    text: "Confidential support for domestic violence, gender rights, and family law issues with a safe referral pathway.",
    textHi: "घरेलू हिंसा, लैंगिक अधिकार और पारिवारिक कानून के मुद्दों पर सुरक्षित रेफरल मार्ग के साथ गोपनीय सहायता।",
    emoji: "♀️",
  },
  {
    title: "Adults aged 55+",
    titleHi: "55 वर्ष से अधिक आयु के वयस्क",
    text: "Help with pension claims, elder abuse protection, health entitlements, and access to senior citizen schemes.",
    textHi: "पेंशन दावों, वृद्ध दुर्व्यवहार संरक्षण, स्वास्थ्य हक़ और वरिष्ठ नागरिक योजनाओं तक पहुँच में सहायता।",
    emoji: "👵",
  },
  {
    title: "People with disabilities",
    titleHi: "दिव्यांगजन",
    text: "Guidance for disability certification, accessible scheme applications, and legal protection under the Rights of Persons with Disabilities Act.",
    textHi: "दिव्यांगता प्रमाणन, सुगम्य योजना आवेदन और दिव्यांगजन अधिकार अधिनियम के तहत कानूनी संरक्षण के लिए मार्गदर्शन।",
    emoji: "♿",
  },
  {
    title: "Visually impaired citizens",
    titleHi: "दृष्टिबाधित नागरिक",
    text: "Audio-friendly help, large-print guidance, and plain-language support for forms and submissions.",
    textHi: "फ़ॉर्म और प्रस्तुतियों के लिए ऑडियो-अनुकूल सहायता, बड़े प्रिंट मार्गदर्शन और सरल भाषा समर्थन।",
    emoji: "👁️",
  },
];

const faqItems = [
  {
    question: "What documents can I upload?",
    questionHi: "मैं कौन-से दस्तावेज़ अपलोड कर सकता हूँ?",
    answer: "You can submit documents related to RTI, complaints, legal notices, and government service proofs.",
    answerHi: "आप RTI, शिकायतों, कानूनी नोटिस और सरकारी सेवा प्रमाणों से संबंधित दस्तावेज़ जमा कर सकते हैं।",
  },
  {
    question: "How quickly will I get help?",
    questionHi: "मुझे कितनी जल्दी सहायता मिलेगी?",
    answer: "Our portal helps you connect to helpline and guidance resources immediately, and response times vary by service.",
    answerHi: "हमारा पोर्टल आपको हेल्पलाइन और मार्गदर्शन संसाधनों से तुरंत जोड़ने में मदद करता है, और प्रतिक्रिया समय सेवा के अनुसार भिन्न होता है।",
  },
  {
    question: "Is my information secure?",
    questionHi: "क्या मेरी जानकारी सुरक्षित है?",
    answer: "Yes. This site uses secure submission channels and official guidance standards for all legal aid services.",
    answerHi: "हाँ। यह साइट सभी विधिक सहायता सेवाओं के लिए सुरक्षित प्रस्तुति चैनल और आधिकारिक मार्गदर्शन मानकों का उपयोग करती है।",
  },
  {
    question: "Can I get help in Hindi, English, or Hinglish?",
    questionHi: "क्या मुझे हिंदी, अंग्रेज़ी या हिंग्लिश में सहायता मिल सकती है?",
    answer: "Yes. The portal supports Hindi, English, and Hinglish.",
    answerHi: "हाँ। यह पोर्टल हिंदी, अंग्रेज़ी और हिंग्लिश में सहायता देता है।",
  },
];

const howItWorks = [
  {
    label: "Step 1",
    labelHi: "चरण 1",
    text: "Select your issue from the main categories and tell us in simple words.",
    textHi: "मुख्य श्रेणियों से अपना मुद्दा चुनें और हमें सरल शब्दों में बताएं।",
  },
  {
    label: "Step 2",
    labelHi: "चरण 2",
    text: "Choose the right support channel: helpline, chat, or document assistance.",
    textHi: "सही सहायता चैनल चुनें: हेल्पलाइन, चैट या दस्तावेज़ सहायता।",
  },
  {
    label: "Step 3",
    labelHi: "चरण 3",
    text: "Receive clear guidance, draft examples, and next-step advice.",
    textHi: "स्पष्ट मार्गदर्शन, ड्राफ़्ट उदाहरण और अगले कदम की सलाह पाएं।",
  },
];

export default function LegalAidPage({ activeTab, onTabChange }) {
  const { speak } = useTTS();
  const { t, isHindi } = useLang();

  useEffect(() => {
    const timer = setTimeout(() => {
      speak(
        isHindi
          ? "विधिक सहायता सेवा पृष्ठ लोड हो गया। आप यहाँ निःशुल्क मार्गदर्शन, आपातकालीन सहायता और दस्तावेज़ सहायता प्राप्त कर सकते हैं।"
          : "Legal aid services page loaded. You can access free guidance, emergency support, and document assistance here."
      );
    }, 700);
    return () => clearTimeout(timer);
  }, [speak, isHindi]);

  return (
    <PageShell showSidebar={false} activeTab={activeTab} onTabChange={onTabChange}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gap: 24 }}>
        <section
          style={{
            background: "linear-gradient(135deg, #0b3d91 0%, #174d83 45%, #1f5d9e 100%)",
            borderRadius: 22,
            padding: 30,
            color: "#fff",
            boxShadow: "0 20px 42px rgba(11, 61, 145, 0.18)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 14 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 14px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.14)",
                border: "1px solid rgba(255,255,255,0.22)",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              <ShieldCheck size={14} />
              {t("सरकार समर्थित सहायता", "Government-supported assistance")}
            </span>
            <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>
              {""}
              🚩 {t("पूरे भारत के नागरिकों द्वारा विश्वसनीय", "Trusted by citizens across India")}
            </span>
          </div>

          <h1 style={{ fontSize: 34, fontWeight: 700, margin: "0 0 14px", lineHeight: 1.15 }}>
            {t("विधिक सहायता, सरल और सुगम", "Legal aid support, made simple and accessible")}
          </h1>
          <p style={{ maxWidth: 760, margin: 0, fontSize: 16, lineHeight: 1.75, color: "rgba(255,255,255,0.9)" }}>
            {t(
              "कानूनी प्रश्नों, प्रमाणपत्रों, दस्तावेज़ मार्गदर्शन और आपातकालीन सेवाओं के लिए भरोसेमंद, आसानी से समझ आने वाली सहायता पाएं। हम नागरिकों को हिंदी, अंग्रेज़ी और हिंग्लिश में आधिकारिक-शैली सहायता प्रदान करते हैं।",
              "Get trusted, easy-to-understand help for legal queries, certificates, document guidance, and emergency services. We assist citizens in Hindi, English, and Hinglish with official-style support."
            )}
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "minmax(180px, 250px) repeat(2, minmax(180px, 1fr))", gap: 14, marginTop: 24 }}>
            <div style={{ display: "grid", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <UserCheck size={20} />
                </span>
                <div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{t("नागरिक-अनुकूल", "Citizen-friendly")}</div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{t("आसान भाषा", "Easy language")}</div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <Star size={20} />
                </span>
                <div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{t("आधिकारिक अनुभव", "Official feel")}</div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{t("सरकारी शैली", "Government style")}</div>
                </div>
              </div>
            </div>

            <div style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
              <GovCard title={t("विधिक सहायता क्यों लें?", "Why use legal aid?")} subtitle={t("हर नागरिक के लिए भरोसेमंद सहायता", "Trusted support for every citizen")} icon={FolderCheck} accentColor="#0f766e">
                <p style={{ margin: 0, lineHeight: 1.7, color: "var(--text-secondary)" }}>
                  {t(
                    "विधिक सहायता आपको रोज़मर्रा के विवादों, आधिकारिक फाइलिंग और कानूनी साक्षरता के लिए सरकार समर्थित सहायता से जोड़ती है। आत्मविश्वास के साथ आगे बढ़ने के लिए इस पोर्टल का उपयोग करें।",
                    "Legal aid connects you with government-supported help for everyday disputes, official filing, and legal literacy. Use this portal to move forward with confidence."
                  )}
                </p>
              </GovCard>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <GovButton variant="primary" size="md" icon={PhoneCall} onClick={() => window.open("tel:1516", "_self")}>{t("1516 पर कॉल करें", "Call 1516")}</GovButton>
                <GovButton variant="secondary" size="md" icon={MessageCircle} onClick={() => window.location.assign("/")}>{t("डैशबोर्ड पर लौटें", "Return to dashboard")}</GovButton>
              </div>
            </div>
          </div>
        </section>

        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
          {serviceCards.map((card) => {
            const Icon = card.icon;
            return (
              <GovCard key={card.title} title={t(card.titleHi, card.title)} subtitle={t(card.subtitleHi, card.subtitle)} accentColor={card.accent} icon={Icon}>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.75 }}>{t(card.textHi, card.text)}</p>
              </GovCard>
            );
          })}
        </div>

        <GovCard title={t("संवेदनशील समूहों के लिए विशेष सहायता", "Special support for vulnerable groups")} subtitle={t("महिलाओं, वरिष्ठ नागरिकों और दिव्यांगजनों के लिए केंद्रित सहायता", "Focused help for women, seniors, and people with disabilities")} icon={Accessibility} accentColor="#0b3d91">
          <div style={{ display: "grid", gap: 14 }}>
            {accessibilitySupport.map((item) => (
              <div key={item.title} style={{ padding: 16, borderRadius: 16, background: "var(--bg-surface-2)", border: "1px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
                  <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{t(item.titleHi, item.title)}</div>
                  <span style={{ fontSize: 18 }}>{item.emoji}</span>
                </div>
                <div style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>{t(item.textHi, item.text)}</div>
              </div>
            ))}

          </div>
        </GovCard>

        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "1fr 1fr" }}>
          <div style={{ display: "grid", gap: 16 }}>
            <GovCard title={t("यह सेवा कैसे काम करती है", "How this service works")} subtitle={t("छोटे सहायक कदम", "Small helpful steps")} icon={BadgeCheck} accentColor="#d97706">
              <div style={{ display: "grid", gap: 12 }}>
                {howItWorks.map((item) => (
                  <div key={item.label} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <div style={{ minWidth: 34, height: 34, borderRadius: 10, background: "var(--navy-light)", color: "var(--navy)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                      {item.label.split(" ")[1]}
                    </div>
                    <div style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>{t(item.textHi, item.text)}</div>
                  </div>
                ))}
              </div>
            </GovCard>

            <GovCard title={t("उपयोगी संसाधन", "Useful resources")} subtitle={t("डाउनलोड करने योग्य मार्गदर्शिकाएँ", "Downloadable guides")} icon={FileText} accentColor="#0f766e">
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 10 }}>
                <li style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: "var(--saffron)", fontSize: 18 }}>📄</span>
                  <span style={{ color: "var(--text-secondary)" }}>{t("RTI आवेदन टेम्पलेट", "RTI application template")}</span>
                </li>
                <li style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: "var(--saffron)", fontSize: 18 }}>📝</span>
                  <span style={{ color: "var(--text-secondary)" }}>{t("नोटिस और शिकायत नमूना", "Notice and complaint sample")}</span>
                </li>
                <li style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: "var(--saffron)", fontSize: 18 }}>🛡️</span>
                  <span style={{ color: "var(--text-secondary)" }}>{t("कानूनी अधिकारों का संक्षिप्त सारांश", "Legal rights quick summary")}</span>
                </li>
                <li style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: "var(--saffron)", fontSize: 18 }}>🦽</span>
                  <span style={{ color: "var(--text-secondary)" }}>{t("दिव्यांग योजना सहायता मार्गदर्शिका", "Disability scheme support guide")}</span>
                </li>
                <li style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: "var(--saffron)", fontSize: 18 }}>👵</span>
                  <span style={{ color: "var(--text-secondary)" }}>{t("वरिष्ठ नागरिकों के अधिकार", "Rights for older citizens")}</span>
                </li>
                <li style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: "var(--saffron)", fontSize: 18 }}>🔊</span>
                  <span style={{ color: "var(--text-secondary)" }}>{t("ऑडियो-अनुकूल सहायता सुझाव", "Audio-friendly help tips")}</span>
                </li>
              </ul>
            </GovCard>
          </div>

          <GovCard title={t("सामान्य प्रश्न", "Common questions")} subtitle={t("नागरिकों के लिए FAQ", "FAQ for citizens")} icon={Star} accentColor="#0b3d91">
            <div style={{ display: "grid", gap: 12 }}>
              {faqItems.map((item) => (
                <div key={item.question} style={{ border: "1px solid var(--border)", borderRadius: 12, padding: 12, background: "var(--bg-surface-2)" }}>
                  <div style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>{t(item.questionHi, item.question)}</div>
                  <div style={{ color: "var(--text-secondary)", lineHeight: 1.6, fontSize: 14 }}>{t(item.answerHi, item.answer)}</div>
                </div>
              ))}
            </div>
          </GovCard>
        </div>
      </div>
    </PageShell>
  );
}
