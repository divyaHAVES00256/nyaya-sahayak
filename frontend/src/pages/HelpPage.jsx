import { useNavigate } from "react-router-dom";
import PageShell from "../components/layout/PageShell";
import GovCard from "../components/ui/GovCard";
import GovButton from "../components/ui/GovButton";
import useLang from "../hooks/useLang";
import { LifeBuoy, PhoneCall, MessageCircle, FileText, ShieldCheck, ChevronRight, Globe2, UserCheck, BookOpen, Phone, Banknote, Scroll } from "lucide-react";

const supportItems = [
  {
    title: "Emergency helpline",
    titleHi: "आपातकालीन हेल्पलाइन",
    subtitle: "24x7 national assistance",
    subtitleHi: "24x7 राष्ट्रीय सहायता",
    text: "Call the national legal services helpline for urgent help, official advice, and direction to the nearest support centre.",
    textHi: "तत्काल सहायता, आधिकारिक सलाह और निकटतम सहायता केंद्र का पता पाने के लिए राष्ट्रीय विधिक सेवा हेल्पलाइन पर कॉल करें।",
    action: "Call 1516",
    actionHi: "1516 पर कॉल करें",
    tel: "1516",
    icon: PhoneCall,
    accent: "#0b3d91",
  },
  {
    title: "Live assistance",
    titleHi: "लाइव सहायता",
    subtitle: "Speak with a volunteer",
    subtitleHi: "स्वयंसेवक से बात करें",
    text: "Get live chat help for common questions about legal rights, documents, and service access.",
    textHi: "कानूनी अधिकार, दस्तावेज़ों और सेवा पहुँच से जुड़े सामान्य सवालों के लिए लाइव चैट सहायता पाएं।",
    action: "Start chat",
    actionHi: "चैट शुरू करें",
    to: "/chat",
    icon: MessageCircle,
    accent: "#d97706",
  },
  {
    title: "Official guidance",
    titleHi: "आधिकारिक मार्गदर्शन",
    subtitle: "Forms and templates",
    subtitleHi: "फ़ॉर्म और टेम्पलेट",
    text: "Download trusted step-by-step guides for RTI, complaints, notices, and other citizen services.",
    textHi: "RTI, शिकायतों, नोटिस और अन्य नागरिक सेवाओं के लिए भरोसेमंद चरण-दर-चरण मार्गदर्शिकाएँ डाउनलोड करें।",
    action: "Open library",
    actionHi: "लाइब्रेरी खोलें",
    to: "/documents",
    icon: FileText,
    accent: "#0f766e",
  },
  {
    title: "Accessibility support",
    titleHi: "सुगम्यता सहायता",
    subtitle: "For women, seniors & more",
    subtitleHi: "महिलाओं, वरिष्ठ नागरिकों और अन्य के लिए",
    text: "Find audio-friendly guidance, large-print notes, and special advice for vulnerable citizens.",
    textHi: "ऑडियो-अनुकूल मार्गदर्शन, बड़े प्रिंट नोट्स और संवेदनशील नागरिकों के लिए विशेष सलाह पाएं।",
    action: "Learn more",
    actionHi: "और जानें",
    to: "/legal-aid",
    icon: Globe2,
    accent: "#0f5478",
  },
];

const emergencyNumbers = [
  {
    title: "Legal services helpline",
    titleHi: "विधिक सेवा हेल्पलाइन",
    value: "1516",
    note: "All-citizen legal support",
    noteHi: "सभी नागरिकों के लिए विधिक सहायता",
    icon: Phone,
  },
  {
    title: "Women & child helpline",
    titleHi: "महिला एवं बाल हेल्पलाइन",
    value: "1091",
    note: "Immediate safety and protection",
    noteHi: "तत्काल सुरक्षा और संरक्षण",
    icon: LifeBuoy,
  },
  {
    title: "Disability helpline",
    titleHi: "दिव्यांग हेल्पलाइन",
    value: "1800-123-4567",
    note: "Support for disability rights",
    noteHi: "दिव्यांग अधिकारों के लिए सहायता",
    icon: Globe2,
  },
  {
    title: "Senior citizen helpline",
    titleHi: "वरिष्ठ नागरिक हेल्पलाइन",
    value: "14567",
    note: "Elder care and pension help",
    noteHi: "वृद्ध देखभाल और पेंशन सहायता",
    icon: UserCheck,
  },
];

const lawAlerts = [
  {
    title: "Protection of Women from Domestic Violence Act, 2005",
    description: "Provides protection orders, shelter homes, and legal aid for women facing abuse.",
    descriptionHi: "घरेलू हिंसा का सामना कर रही महिलाओं के लिए संरक्षण आदेश, आश्रय गृह और विधिक सहायता प्रदान करता है।",
    icon: Scroll,
  },
  {
    title: "Rights of Persons with Disabilities Act, 2016",
    description: "Ensures access, equality, and support services for persons with disabilities.",
    descriptionHi: "दिव्यांगजनों के लिए पहुँच, समानता और सहायता सेवाएँ सुनिश्चित करता है।",
    icon: Banknote,
  },
  {
    title: "Maintenance and Welfare of Parents and Senior Citizens Act, 2007",
    description: "Protects senior citizens' rights and enables claims for maintenance and care.",
    descriptionHi: "वरिष्ठ नागरिकों के अधिकारों की रक्षा करता है और भरण-पोषण एवं देखभाल के दावे सक्षम बनाता है।",
    icon: BookOpen,
  },
  {
    title: "Indian Penal Code, Section 498A",
    description: "Offers legal protection against cruelty by husband or relatives, including dowry-related offences.",
    descriptionHi: "पति या रिश्तेदारों द्वारा क्रूरता, जिसमें दहेज संबंधी अपराध भी शामिल हैं, के विरुद्ध कानूनी संरक्षण देता है।",
    icon: ShieldCheck,
  },
  {
    title: "Right to Information Act, 2005",
    description: "Enables citizens to seek information from public authorities and promotes government transparency.",
    descriptionHi: "नागरिकों को सार्वजनिक प्राधिकरणों से जानकारी प्राप्त करने में सक्षम बनाता है और सरकारी पारदर्शिता को बढ़ावा देता है।",
    icon: Globe2,
  },
  {
    title: "National Food Security Act, 2013",
    description: "Provides subsidised food grains to eligible households and helps protect vulnerable citizens.",
    descriptionHi: "पात्र परिवारों को रियायती खाद्यान्न प्रदान करता है और संवेदनशील नागरिकों की रक्षा में सहायता करता है।",
    icon: Banknote,
  },
  {
    title: "Protection of Children from Sexual Offences Act, 2012",
    description: "Strengthens care and protection for children and ensures speedy justice in sexual abuse cases.",
    descriptionHi: "बच्चों की देखभाल और संरक्षण को सुदृढ़ करता है और यौन शोषण के मामलों में त्वरित न्याय सुनिश्चित करता है।",
    icon: ShieldCheck,
  },
];

const faqItems = [
  {
    question: "How can I request legal assistance?",
    questionHi: "मैं विधिक सहायता का अनुरोध कैसे कर सकता हूँ?",
    answer: "Choose the relevant service category and use the legal aid or document support options available on the portal.",
    answerHi: "प्रासंगिक सेवा श्रेणी चुनें और पोर्टल पर उपलब्ध विधिक सहायता या दस्तावेज़ सहायता विकल्पों का उपयोग करें।",
  },
  {
    question: "Which languages can I use?",
    questionHi: "मैं किन भाषाओं में सहायता पा सकता हूँ?",
    answer: "The portal supports Hindi, English, and Hinglish.",
    answerHi: "यह पोर्टल हिंदी, अंग्रेज़ी और हिंग्लिश में सहायता देता है।",
  },
  {
    question: "Can I upload documents for review?",
    questionHi: "क्या मैं समीक्षा के लिए दस्तावेज़ अपलोड कर सकता हूँ?",
    answer: "Yes. The Documents section allows you to upload files securely for official guidance and processing.",
    answerHi: "हाँ। दस्तावेज़ अनुभाग आपको आधिकारिक मार्गदर्शन और प्रसंस्करण के लिए सुरक्षित रूप से फ़ाइलें अपलोड करने देता है।",
  },
  {
    question: "Where can I find helpline numbers for special support?",
    questionHi: "विशेष सहायता के लिए हेल्पलाइन नंबर कहाँ मिलेंगे?",
    answer: "Use the helpline section on this page for urgent support and the accessibility card for women, seniors, and disability-related help.",
    answerHi: "तत्काल सहायता के लिए इस पृष्ठ का हेल्पलाइन अनुभाग और महिलाओं, वरिष्ठ नागरिकों एवं दिव्यांगता संबंधी सहायता के लिए सुगम्यता कार्ड का उपयोग करें।",
  },
];

export default function HelpPage({ activeTab, onTabChange }) {
  const navigate = useNavigate();
  const { t } = useLang();

  // Open the device dialer with the selected helpline number.
  const dialNumber = (phoneNumber) => {
    window.open(`tel:${phoneNumber}`, "_self");
  };

  return (
    <PageShell showSidebar={false} activeTab={activeTab} onTabChange={onTabChange}>
      <div style={{ maxWidth: 1180, margin: "0 auto", display: "grid", gap: 24, padding: "0 8px" }}>
        <section
          style={{
            background: "linear-gradient(135deg, #0b3d91 0%, #145f97 45%, #0f4f76 100%)",
            borderRadius: 24,
            padding: 32,
            color: "#fff",
            boxShadow: "0 24px 56px rgba(11, 61, 145, 0.18)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", marginBottom: 18 }}>
            <div style={{ width: 54, height: 54, borderRadius: 16, background: "rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <LifeBuoy size={24} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.9 }}>{t("सहायता एवं समर्थन", "Help & Support")}</div>
              <h1 style={{ fontSize: 36, fontWeight: 800, margin: "10px 0 10px", lineHeight: 1.1 }}>{t("आधिकारिक सहायता, स्पष्ट मार्गदर्शन, आपातकालीन नंबर।", "Official support, clear guidance, emergency numbers.")}</h1>
              <p style={{ maxWidth: 760, fontSize: 16, lineHeight: 1.8, color: "rgba(255,255,255,0.9)" }}>
                {t(
                  "विधिक हेल्पलाइन, लाइव सहायता, दस्तावेज़ समर्थन और नागरिकों की रक्षा करने वाले कानूनों तक तेज़ पहुँच प्राप्त करें। यह पृष्ठ आपका सरकारी-शैली सहायता डैशबोर्ड है।",
                  "Get fast access to legal helplines, live assistance, document support, and laws that protect citizens. This page is your government-style support dashboard."
                )}
              </p>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, marginTop: 18 }}>
            {supportItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} style={{ padding: 18, borderRadius: 18, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{t(item.titleHi, item.title)}</div>
                      <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>{t(item.subtitleHi, item.subtitle)}</div>
                    </div>
                  </div>
                  <p style={{ margin: 0, lineHeight: 1.75, color: "rgba(255,255,255,0.88)" }}>{t(item.textHi, item.text)}</p>
                  <GovButton
                    variant="secondary"
                    size="sm"
                    icon={ChevronRight}
                    style={{ marginTop: 14 }}
                    onClick={() => (item.tel ? dialNumber(item.tel) : navigate(item.to))}
                  >
                    {t(item.actionHi, item.action)}
                  </GovButton>
                </div>
              );
            })}
          </div>
        </section>

        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "1fr 1fr" }}>
          <GovCard title={t("महत्वपूर्ण विधिक नंबर", "Important legal numbers")} subtitle={t("हेल्पलाइन जो आपको जाननी चाहिए", "Helplines you should know")} icon={Phone} accentColor="#0b3d91">
            <div style={{ display: "grid", gap: 12 }}>
              {emergencyNumbers.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} style={{ display: "grid", gap: 8, padding: 16, borderRadius: 14, background: "var(--bg-surface-2)", border: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: "var(--navy-light)", color: "var(--navy)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>{t(item.titleHi, item.title)}</div>
                        <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{t(item.noteHi, item.note)}</div>
                      </div>
                    </div>
                    <a
                      href={`tel:${item.value}`}
                       aria-label={`${t("कॉल करें", "Call")} ${t(item.titleHi, item.title)} ${item.value}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        fontWeight: 700,
                        fontSize: 18,
                        color: "var(--navy)",
                        textDecoration: "none",
                        width: "fit-content",
                      }}
                    >
                      <PhoneCall size={16} aria-hidden="true" />
                      <span>{item.value}</span>
                    </a>
                  </div>
                );
              })}
            </div>
          </GovCard>

          <GovCard title={t("सामान्य महत्वपूर्ण कानून", "Common important laws")} subtitle={t("अपने अधिकार जानें", "Know your rights")} icon={Scroll} accentColor="#0f766e">
            <div style={{ display: "grid", gap: 12 }}>
              {lawAlerts.map((law) => (
                <details key={law.title} style={{ border: "1px solid var(--border)", borderRadius: 14, background: "var(--bg-surface-2)", padding: 14 }}>
                  <summary style={{ cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, fontWeight: 700, color: "var(--text-primary)" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <law.icon size={16} />
                      <span>{law.title}</span>
                    </span>
                    <span>📌</span>
                  </summary>
                  <div style={{ marginTop: 10, color: "var(--text-secondary)", lineHeight: 1.7 }}>{t(law.descriptionHi, law.description)}</div>
                </details>
              ))}
            </div>
          </GovCard>
        </div>

        <GovCard title={t("यह पृष्ठ कैसे काम करता है", "How this page works")} subtitle={t("आपका डैशबोर्ड-शैली सहायता केंद्र", "Your dashboard-style help centre")} icon={ShieldCheck} accentColor="#0b3d91">
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ fontSize: 22 }}>🛡️</span>
              <div>
                <div style={{ fontWeight: 700 }}>{t("हेल्पलाइन या चैट से शुरू करें", "Start with a helpline or chat")}</div>
                <div style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>{t("अपने अनुरोध से मेल खाने वाली सेवा चुनें: तत्काल सहायता, दस्तावेज़ मार्गदर्शन या सुगम्यता सहायता।", "Choose the service that matches your request: urgent help, document guidance, or accessibility support.")}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ fontSize: 22 }}>📄</span>
              <div>
                <div style={{ fontWeight: 700 }}>{t("मुख्य दस्तावेज़ पास रखें", "Keep key documents nearby")}</div>
                <div style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>{t("आधार, पते का प्रमाण, मेडिकल रिपोर्ट और शिकायत नोट्स साझा करना उपयोगी होता है।", "Aadhaar, proof of address, medical reports, and complaint notes are helpful to share.")}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ fontSize: 22 }}>✅</span>
              <div>
                <div style={{ fontWeight: 700 }}>{t("कानूनों को अपना मार्गदर्शक बनाएं", "Use laws as your guide")}</div>
                <div style={{ color: "var(--text-secondary)", lineHeight: 1.7 }}>{t("नीचे दिए गए मुख्य अधिनियम देखें और यदि आपको कानूनी संरक्षण या सहायता चाहिए तो उनका उल्लेख करें।", "See the key acts below and mention them if you need legal protection or support.")}</div>
              </div>
            </div>
          </div>
        </GovCard>

        <GovCard title={t("अक्सर पूछे जाने वाले प्रश्न", "Frequently asked questions")} subtitle={t("नागरिक सहायता के उत्तर", "Citizen support answers")} icon={ShieldCheck} accentColor="#0f766e">
          <div style={{ display: "grid", gap: 12 }}>
            {faqItems.map((item) => (
              <div key={item.question} style={{ border: "1px solid var(--border)", borderRadius: 14, padding: 16, background: "var(--bg-surface-2)" }}>
                <div style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>{t(item.questionHi, item.question)}</div>
                <div style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: 14 }}>{t(item.answerHi, item.answer)}</div>
              </div>
            ))}
          </div>
        </GovCard>
      </div>
    </PageShell>
  );
}
