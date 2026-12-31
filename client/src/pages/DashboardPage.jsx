import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Server,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  Play,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import MetricCard from "../components/MetricCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import {
  fetchDashboard,
  checkAllServicesNow,
  getErrorMessage,
} from "../api/client.js";
import { formatDateTime, formatShortTime, formatResponseTime } from "../utils/formatters.js";

const BAR_COLORS = {
  Healthy: "#16a34a",
  Slow: "#d97706",
  Failing: "#dc2626",
  Unchecked: "#94a3b8",
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingAll, setCheckingAll] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setError("");
      const summary = await fetchDashboard();
      setData(summary);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleCheckAll() {
    setCheckingAll(true);
    setNotice("");
    setError("");
    try {
      const res = await checkAllServicesNow();
      setNotice(
        res.checkedCount === 0
          ? "No services registered yet. Add a service on the Services page."
          : `Checked ${res.checkedCount} service(s). Dashboard updated with live results.`
      );
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to run health checks."));
    } finally {
      setCheckingAll(false);
    }
  }

  if (loading) {
    return <div className="state-box">Loading dashboard metrics...</div>;
  }

  const services = data?.services || { total: 0, healthy: 0, slow: 0, failing: 0, unknown: 0 };
  const incidents = data?.incidents || { open: 0, acknowledged: 0, resolved: 0, active: 0 };
  const checks = data?.checks || { total: 0, failed: 0, averageResponseTimeMs: 0 };
  const recentChecks = data?.recentChecks || [];
  const activeIncidents = data?.activeIncidents || [];
  const chartData = (data?.responseTrend || []).map((item) => ({
    ...item,
    timeLabel: formatShortTime(item.checkedAt),
  }));

  const statusChartData = [
    { name: "Healthy", count: services.healthy },
    { name: "Slow", count: services.slow },
    { name: "Failing", count: services.failing },
    { name: "Unchecked", count: services.unknown },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Live overview of registered services, check history, and active incidents from MongoDB.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadDashboard}
            disabled={checkingAll}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCheckAll}
            disabled={checkingAll}
          >
            <Play size={15} />
            {checkingAll ? "Checking..." : "Check All Services"}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="metrics-grid">
        <MetricCard
          label="Total Services"
          value={services.total}
          helper={`${checks.total} total checks logged`}
          icon={Server}
          tone="blue"
        />
        <MetricCard
          label="Healthy"
          value={services.healthy}
          helper={`Avg response: ${formatResponseTime(checks.averageResponseTimeMs)}`}
          icon={CheckCircle2}
          tone="green"
        />
        <MetricCard
          label="Unhealthy (Failing)"
          value={services.failing}
          helper={`${checks.failed} failed checks total`}
          icon={XCircle}
          tone="red"
        />
        <MetricCard
          label="Slow Services"
          value={services.slow}
          helper="Above slow threshold"
          icon={Clock}
          tone="amber"
        />
        <MetricCard
          label="Open Incidents"
          value={incidents.open}
          helper={`${incidents.acknowledged} acknowledged · ${incidents.resolved} resolved`}
          icon={AlertTriangle}
          tone={incidents.open > 0 ? "red" : "neutral"}
        />
      </div>

      <div className="charts-grid">
        <section className="card chart-card">
          <div className="card-header">
            <div>
              <h2>Response Time Trend</h2>
              <p className="muted-text">Last {chartData.length} API health checks (ms)</p>
            </div>
          </div>
          {chartData.length === 0 ? (
            <div className="empty-inline">
              No check history yet. Add a service and click <strong>Check Now</strong>.
            </div>
          ) : (
            <div className="chart-area">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rtFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="timeLabel" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} unit="ms" />
                  <Tooltip
                    formatter={(value) => [`${value} ms`, "Response Time"]}
                    labelFormatter={(label, payload) =>
                      payload?.[0]?.payload?.serviceName
                        ? `${payload[0].payload.serviceName} (${label})`
                        : label
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="responseTimeMs"
                    stroke="#2563eb"
                    strokeWidth={2}
                    fill="url(#rtFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="card chart-card">
          <div className="card-header">
            <div>
              <h2>Service Health Breakdown</h2>
              <p className="muted-text">Current status of monitored services</p>
            </div>
          </div>
          {services.total === 0 ? (
            <div className="empty-inline">
              No services registered yet.{" "}
              <Link to="/services" className="inline-link">
                Add your first service
              </Link>
              .
            </div>
          ) : (
            <div className="chart-area">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={statusChartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#475569" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {statusChartData.map((entry) => (
                      <Cell key={entry.name} fill={BAR_COLORS[entry.name]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <div className="bottom-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2>Recent Monitoring Results</h2>
              <p className="muted-text">Latest recorded API checks</p>
            </div>
            <Link to="/history" className="inline-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {recentChecks.length === 0 ? (
            <div className="empty-inline">No monitoring checks recorded yet.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Status</th>
                    <th>HTTP</th>
                    <th>Time</th>
                    <th>Checked At</th>
                  </tr>
                </thead>
                <tbody>
                  {recentChecks.map((log) => (
                    <tr key={log._id}>
                      <td className="font-medium">{log.serviceName}</td>
                      <td>
                        <StatusBadge status={log.status} />
                      </td>
                      <td className="mono">{log.statusCode ?? "—"}</td>
                      <td className="mono">{formatResponseTime(log.responseTimeMs)}</td>
                      <td className="muted-text">{formatDateTime(log.checkedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2>Active Incidents</h2>
              <p className="muted-text">Open &amp; acknowledged issues</p>
            </div>
            <Link to="/incidents" className="inline-link">
              Manage <ArrowRight size={14} />
            </Link>
          </div>

          {activeIncidents.length === 0 ? (
            <div className="empty-inline empty-ok">
              No active incidents. All monitored services are clear.
            </div>
          ) : (
            <div className="incident-mini-list">
              {activeIncidents.map((inc) => (
                <div key={inc._id} className="incident-mini-item">
                  <div className="incident-mini-top">
                    <span className="font-medium">{inc.serviceName}</span>
                    <div className="badge-row">
                      {inc.recoveryDetected && <StatusBadge status="recovered" />}
                      <StatusBadge status={inc.status} />
                    </div>
                  </div>
                  <p className="incident-mini-reason">{inc.reason}</p>
                  <div className="muted-small">
                    Failures: {inc.failureCount} · Opened {formatDateTime(inc.openedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
