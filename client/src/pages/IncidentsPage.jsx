import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw, Check, CheckCircle2 } from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import {
  fetchIncidents,
  acknowledgeIncident,
  resolveIncident,
  getErrorMessage,
} from "../api/client.js";
import { formatDateTime, formatResponseTime } from "../utils/formatters.js";

const TABS = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "acknowledged", label: "Acknowledged" },
  { key: "resolved", label: "Resolved" },
];

export default function IncidentsPage() {
  const [filter, setFilter] = useState("all");
  const [incidents, setIncidents] = useState([]);
  const [counts, setCounts] = useState({ all: 0, open: 0, acknowledged: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [notes, setNotes] = useState({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadIncidents = useCallback(async (activeFilter) => {
    try {
      setError("");
      const data = await fetchIncidents(activeFilter);
      setIncidents(data.incidents);
      setCounts(data.counts);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load incidents."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIncidents(filter);
  }, [filter, loadIncidents]);

  async function handleAcknowledge(incident) {
    setBusyId(incident._id);
    setError("");
    setNotice("");
    try {
      await acknowledgeIncident(incident._id);
      setNotice(`Incident for "${incident.serviceName}" acknowledged.`);
      await loadIncidents(filter);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to acknowledge incident."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleResolve(incident) {
    setBusyId(incident._id);
    setError("");
    setNotice("");
    try {
      const note = notes[incident._id] || "";
      await resolveIncident(incident._id, note);
      setNotes((prev) => ({ ...prev, [incident._id]: "" }));
      setNotice(`Incident for "${incident.serviceName}" resolved.`);
      await loadIncidents(filter);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to resolve incident."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Incidents</h1>
          <p className="page-subtitle">
            Automatically created when repeated failures occur. Duplicate open incidents are prevented per service.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => loadIncidents(filter)}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="filter-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            className={`tab-btn ${filter === tab.key ? "is-active" : ""}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label} <span className="tab-count">{counts[tab.key] ?? 0}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="state-box">Loading incidents...</div>
      ) : incidents.length === 0 ? (
        <section className="card empty-state">
          <h3>No {filter === "all" ? "" : `${filter} `}incidents found</h3>
          <p className="muted-text">
            When a monitored service fails repeatedly (reaching its failure threshold), an incident will appear here automatically.
          </p>
        </section>
      ) : (
        <div className="incident-list">
          {incidents.map((inc) => (
            <article key={inc._id} className="card incident-card">
              <div className="incident-card-header">
                <div>
                  <div className="incident-title-row">
                    <h3>{inc.serviceName}</h3>
                    <StatusBadge status={inc.status} />
                    {inc.recoveryDetected && inc.status !== "resolved" && (
                      <StatusBadge status="recovered" />
                    )}
                  </div>
                  <div className="service-url-cell">{inc.url}</div>
                </div>

                <div className="incident-meta-right">
                  <span className="pill-stat">Failures: {inc.failureCount}</span>
                  {inc.lastStatusCode !== null && (
                    <span className="pill-stat mono">HTTP {inc.lastStatusCode}</span>
                  )}
                  <span className="pill-stat mono">
                    {formatResponseTime(inc.lastResponseTimeMs)}
                  </span>
                </div>
              </div>

              <div className="incident-details">
                <div className="detail-block">
                  <span className="detail-label">Observed Failure Reason (Confirmed)</span>
                  <p className="detail-reason">{inc.reason}</p>
                </div>

                {inc.possibleCauses?.length > 0 && (
                  <div className="detail-block">
                    <span className="detail-label">Possible Causes to Check (Rule-Based)</span>
                    <ul className="cause-list">
                      {inc.possibleCauses.map((cause, idx) => (
                        <li key={idx}>{cause}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {inc.recoveryDetected && inc.status !== "resolved" && (
                  <div className="alert alert-success compact-alert">
                    Recovery detected at {formatDateTime(inc.recoveredAt)} — the service responded successfully again and this incident is ready to resolve.
                  </div>
                )}

                {inc.resolutionNote && (
                  <div className="detail-block">
                    <span className="detail-label">Resolution Note</span>
                    <p className="muted-text">{inc.resolutionNote}</p>
                  </div>
                )}
              </div>

              <div className="incident-footer">
                <div className="muted-small">
                  Opened: {formatDateTime(inc.openedAt)} · Last failed:{" "}
                  {formatDateTime(inc.lastFailedAt)}
                  {inc.acknowledgedAt && ` · Ack: ${formatDateTime(inc.acknowledgedAt)}`}
                  {inc.resolvedAt && ` · Resolved: ${formatDateTime(inc.resolvedAt)}`}
                </div>

                {inc.status !== "resolved" && (
                  <div className="incident-actions">
                    <input
                      type="text"
                      className="note-input"
                      placeholder="Optional resolution note..."
                      value={notes[inc._id] || ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [inc._id]: e.target.value }))
                      }
                      maxLength={300}
                    />
                    {inc.status === "open" && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={busyId === inc._id}
                        onClick={() => handleAcknowledge(inc)}
                      >
                        <Check size={14} />
                        Acknowledge
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      disabled={busyId === inc._id}
                      onClick={() => handleResolve(inc)}
                    >
                      <CheckCircle2 size={14} />
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
