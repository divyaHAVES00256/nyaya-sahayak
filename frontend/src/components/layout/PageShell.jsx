import { useState, useEffect, useRef } from "react";
import GovHeader from "./GovHeader";
import Sidebar from "./Sidebar";
import GovFooter from "./GovFooter";
import useAccessibilityStore from "../../store/accessibilityStore";

export default function PageShell({
  children,
  showSidebar = true,
  activeTab,
  onTabChange,
  flush = false,
}) {
  const [activeTopic, setActiveTopic] = useState("rti");
  const darkMode = useAccessibilityStore((s) => s.darkMode);

  const headerRef = useRef(null);
  const [headerHeight, setHeaderHeight] = useState(138);

  // Apply / remove data-theme on the html element whenever darkMode changes
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
  }, [darkMode]);

  // Keep the content offset in sync with the real (fixed) header height so
  // pages start exactly under the header with no gap or overlap.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;

    const update = () => setHeaderHeight(el.getBoundingClientRect().height);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "var(--bg-page)",
        color: "var(--text-primary)",
        transition: "background-color 0.25s ease, color 0.25s ease",
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        "--header-height": `${headerHeight}px`,
      }}
    >
      <GovHeader
        activeTab={activeTab ?? "home"}
        onTabChange={onTabChange}
        headerRef={headerRef}
      />

      <div
        className="flex"
        style={{
          paddingTop: `${headerHeight}px`,
          flex: 1,
          minHeight: 0,
          display: "flex",
        }}
      >
        {showSidebar && (
          <Sidebar activeTopic={activeTopic} onTopicChange={setActiveTopic} />
        )}

        <div
          className="flex-1 flex flex-col"
          style={{
            marginLeft: showSidebar ? "260px" : 0,
            minHeight: 0,
            flex: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <main
            id="main-content"
            className={flush ? "flex-1" : "flex-1 p-6"}
            tabIndex={-1}
            style={{ flex: 1, padding: flush ? 0 : "28px 24px 48px" }}
          >
            {typeof children === "function"
              ? children({ activeTopic, setActiveTopic })
              : children}
          </main>
          <GovFooter />
        </div>
      </div>
    </div>
  );
}