import React from "react";
import { NavLink } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Server,
  AlertTriangle,
  History,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/services", label: "Services", icon: Server },
  { to: "/incidents", label: "Incidents", icon: AlertTriangle },
  { to: "/history", label: "Monitoring History", icon: History },
];

export default function Sidebar({ isOpen, onClose, systemHealth }) {
  const statusClass =
    systemHealth.status === "connected"
      ? "is-online"
      : systemHealth.status === "degraded"
      ? "is-warn"
      : "is-offline";

  const statusLabel =
    systemHealth.status === "connected"
      ? "API & MongoDB Online"
      : systemHealth.status === "degraded"
      ? "Database Degraded"
      : systemHealth.status === "checking"
      ? "Checking Backend..."
      : "Backend Offline";

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Activity size={18} strokeWidth={2.4} />
            </div>
            <div>
              <div className="brand-name">API Sentinel</div>
              <div className="brand-sub">Health Monitoring</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close"
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="system-pill">
            <span className={`dot ${statusClass}`} />
            <div>
              <div className="system-pill-title">{statusLabel}</div>
              <div className="system-pill-sub">DB: {systemHealth.db}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
