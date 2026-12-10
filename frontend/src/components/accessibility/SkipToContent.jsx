import { useState } from "react";

const hiddenStyle = {
  position: "absolute",
  left: "-9999px",
  top: 0,
  width: 1,
  height: 1,
  overflow: "hidden",
  whiteSpace: "nowrap",
};

const visibleStyle = {
  position: "fixed",
  top: 8,
  left: 8,
  zIndex: 2000,
  width: "auto",
  height: "auto",
  overflow: "visible",
  padding: "8px 16px",
  borderRadius: 6,
  backgroundColor: "#185FA5",
  color: "#ffffff",
  textDecoration: "none",
  fontWeight: 600,
  outline: "none",
};

export default function SkipToContent() {
  const [focused, setFocused] = useState(false);

  return (
    <a
      href="#main-content"
      style={focused ? visibleStyle : hiddenStyle}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      Skip to main content
    </a>
  );
}
