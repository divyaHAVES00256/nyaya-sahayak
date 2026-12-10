import { ExternalLink, Phone, PhoneCall, Siren } from "lucide-react";
import PageShell from "../components/layout/PageShell";

const urgentNumbers = [
  { name: "Police", number: "100" },
  { name: "Emergency", number: "112" },
  { name: "Women", number: "181" },
  { name: "Children", number: "1098" },
];

const helplineGroups = [
  {
    title: "Free legal aid",
    contacts: [
      { name: "NALSA Legal Services", number: "15100", detail: "Free legal aid · 24×7" },
      { name: "Tele-Law Service", number: "1800-123-5678", detail: "Village legal access" },
      { name: "Consumer Helpline", number: "1915", detail: "Mon–Sat · 9am–5pm" },
    ],
  },
  {
    title: "Women & vulnerable groups",
    contacts: [
      { name: "NCW — Women Helpline", number: "7827170170", detail: "Domestic violence · 24×7" },
      { name: "SC/ST Atrocity Helpline", number: "14566", detail: "Rights protection" },
      { name: "Senior Citizen Helpline", number: "14567", detail: "Elder rights · abuse" },
    ],
  },
];

const onlineServices = [
  {
    name: "eCourts Services",
    detail: "Case tracking online",
    url: "https://ecourts.gov.in/ecourts_home/",
  },
  {
    name: "NALSA Online Aid",
    detail: "Apply for legal aid",
    url: "https://nalsa.gov.in/",
  },
];

function CallLink({ name, number, urgent = false }) {
  return (
    <a
      href={`tel:${number}`}
      aria-label={`Call ${name} at ${number}`}
      className="emergency-call-link"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        minHeight: 42,
        padding: "8px 14px",
        borderRadius: 8,
        background: urgent ? "#a61f1f" : "#087f48",
        color: "#fff",
        fontWeight: 700,
        textDecoration: "none",
        whiteSpace: "nowrap",
      }}
    >
      <PhoneCall size={16} aria-hidden="true" />
      {urgent ? `${number} — ${name}` : "Call"}
    </a>
  );
}

export default function EmergencyPage({ activeTab, onTabChange }) {
  return (
    <PageShell showSidebar={false} activeTab={activeTab} onTabChange={onTabChange}>
      <div style={{ maxWidth: 920, margin: "0 auto", display: "grid", gap: 28 }}>
        <header>
          <p style={{ margin: "0 0 6px", color: "var(--text-muted)", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Help when you need it
          </p>
          <h1 style={{ margin: 0, color: "var(--text-primary)", fontSize: "clamp(28px, 4vw, 38px)", lineHeight: 1.2 }}>
            Emergency numbers & services
          </h1>
          <p style={{ margin: "10px 0 0", color: "var(--text-secondary)", lineHeight: 1.7 }}>
            Tap a number to open your device’s phone dialer. For immediate danger, call 112.
          </p>
        </header>

        <section
          aria-labelledby="urgent-heading"
          style={{
            padding: 20,
            border: "1px solid #e8a3a3",
            borderRadius: 14,
            background: "var(--saffron-light)",
          }}
        >
          <h2 id="urgent-heading" style={{ display: "flex", alignItems: "center", gap: 9, margin: "0 0 14px", color: "var(--text-primary)", fontSize: 20 }}>
            <Siren size={20} aria-hidden="true" />
            Emergency numbers
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))", gap: 10 }}>
            {urgentNumbers.map((item) => (
              <CallLink key={item.number} name={item.name} number={item.number} urgent />
            ))}
          </div>
        </section>

        {helplineGroups.map((group) => (
          <section key={group.title} aria-labelledby={`group-${group.title.replace(/\W+/g, "-").toLowerCase()}`}>
            <h2
              id={`group-${group.title.replace(/\W+/g, "-").toLowerCase()}`}
              style={{ margin: "0 0 12px", color: "var(--text-muted)", fontSize: 13, fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase" }}
            >
              {group.title}
            </h2>
            <div style={{ display: "grid", gap: 10 }}>
              {group.contacts.map((item) => (
                <article
                  key={item.number}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 14,
                    padding: "16px",
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--bg-surface)",
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <Phone size={18} aria-hidden="true" style={{ color: "var(--navy)", marginTop: 3, flexShrink: 0 }} />
                    <div>
                      <h3 style={{ margin: 0, color: "var(--text-primary)", fontSize: 16 }}>{item.name}</h3>
                      <p style={{ margin: "4px 0 0", color: "var(--text-secondary)", fontSize: 13 }}>{item.detail}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <strong style={{ color: "var(--saffron)", fontSize: 18 }}>{item.number}</strong>
                    <CallLink name={item.name} number={item.number} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        <section aria-labelledby="online-services-heading">
          <h2
            id="online-services-heading"
            style={{ margin: "0 0 12px", color: "var(--text-muted)", fontSize: 13, fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase" }}
          >
            Online services
          </h2>
          <div style={{ display: "grid", gap: 10 }}>
            {onlineServices.map((item) => (
              <article
                key={item.name}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                  padding: "16px",
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  background: "var(--bg-surface)",
                  boxShadow: "var(--shadow-card)",
                }}
              >
                <div>
                  <h3 style={{ margin: 0, color: "var(--text-primary)", fontSize: 16 }}>{item.name}</h3>
                  <p style={{ margin: "4px 0 0", color: "var(--text-secondary)", fontSize: 13 }}>{item.detail}</p>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    minHeight: 42,
                    padding: "8px 14px",
                    borderRadius: 8,
                    background: "#087f48",
                    color: "#fff",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  Visit
                </a>
              </article>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
