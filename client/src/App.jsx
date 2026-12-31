import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./components/Sidebar.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";
import IncidentsPage from "./pages/IncidentsPage.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";
import { fetchHealth } from "./api/client.js";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [systemHealth, setSystemHealth] = useState({ status: "checking", db: "unknown" });

  useEffect(() => {
    let active = true;

    async function checkBackend() {
      try {
        const data = await fetchHealth();
        if (active) {
          setSystemHealth({
            status: data.status === "ok" ? "connected" : "degraded",
            db: data.database?.status || "unknown",
          });
        }
      } catch {
        if (active) {
          setSystemHealth({ status: "offline", db: "disconnected" });
        }
      }
    }

    checkBackend();
    const timer = setInterval(checkBackend, 20000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        systemHealth={systemHealth}
      />

      <div className="app-main">
        <header className="mobile-topbar">
          <button
            type="button"
            className="icon-btn"
            aria-label="Open navigation menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <span className="mobile-brand">API Sentinel</span>
        </header>

        <main className="page-container">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/incidents" element={<IncidentsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
