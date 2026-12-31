import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import { fetchLogs, fetchServices, getErrorMessage } from "../api/client.js";
import { formatDateTime, formatResponseTime } from "../utils/formatters.js";

export default function HistoryPage() {
  const [logs, setLogs] = useState([]);
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    try {
      setError("");
      const [logList, serviceList] = await Promise.all([
        fetchLogs({ serviceId, status, limit: 100 }),
        fetchServices(),
      ]);
      setLogs(logList);
      setServices(serviceList);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load monitoring history."));
    } finally {
      setLoading(false);
    }
  }, [serviceId, status]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Monitoring History</h1>
          <p className="page-subtitle">
            Complete log of previous API health checks stored in MongoDB.
          </p>
        </div>

        <button type="button" className="btn btn-secondary" onClick={loadHistory}>
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="card filter-bar">
        <div className="filter-group">
          <label htmlFor="filter-service">Service</label>
          <select
            id="filter-service"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
          >
            <option value="">All Services</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="healthy">Healthy</option>
            <option value="slow">Slow</option>
            <option value="failing">Failing</option>
          </select>
        </div>

        <div className="filter-summary muted-text">
          Showing {logs.length} check{logs.length === 1 ? "" : "s"}
        </div>
      </section>

      <section className="card">
        {loading ? (
          <div className="state-box">Loading monitoring history...</div>
        ) : logs.length === 0 ? (
          <div className="empty-state">
            <h3>No monitoring logs match your filters</h3>
            <p className="muted-text">
              Run a health check from the Services page or Dashboard to record monitoring results.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Status</th>
                  <th>HTTP Code</th>
                  <th>Response Time</th>
                  <th>Error / Note</th>
                  <th>Date &amp; Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <div className="service-name-cell">{log.serviceName}</div>
                      <div className="service-url-cell">{log.url}</div>
                    </td>
                    <td>
                      <StatusBadge status={log.status} />
                    </td>
                    <td className="mono">{log.statusCode ?? "—"}</td>
                    <td className="mono">{formatResponseTime(log.responseTimeMs)}</td>
                    <td className="muted-text">
                      {log.errorMessage ? (
                        <span className="error-text">{log.errorMessage}</span>
                      ) : log.status === "slow" ? (
                        "Exceeded slow threshold"
                      ) : (
                        "OK"
                      )}
                    </td>
                    <td className="muted-text">{formatDateTime(log.checkedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
