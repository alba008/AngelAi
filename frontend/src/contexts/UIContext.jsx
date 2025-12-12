// src/contexts/UIContext.jsx
import { createContext, useContext, useMemo, useState, useEffect } from "react";

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // persist desktop collapsed state like ChatGPT
  useEffect(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    if (saved != null) setSidebarCollapsed(saved === "true");
  }, []);
  useEffect(() => {
    localStorage.setItem("sidebarCollapsed", String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  const value = useMemo(
    () => ({
      sidebarOpenMobile,
      setSidebarOpenMobile,
      sidebarCollapsed,
      setSidebarCollapsed,
      toggleMobile: () => setSidebarOpenMobile((v) => !v),
      toggleCollapse: () => setSidebarCollapsed((v) => !v),
    }),
    [sidebarOpenMobile, sidebarCollapsed]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used within <UIProvider>");
  return ctx;
}
