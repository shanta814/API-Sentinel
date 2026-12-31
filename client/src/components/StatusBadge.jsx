import React from "react";

const LABELS = {
  healthy: "Healthy",
  slow: "Slow",
  failing: "Failing",
  unknown: "Unchecked",
  open: "Open",
  acknowledged: "Acknowledged",
  resolved: "Resolved",
  recovered: "Recovered",
};

export default function StatusBadge({ status }) {
  const key = (status || "unknown").toLowerCase();
  const label = LABELS[key] || status;

  return (
    <span className={`badge badge-${key}`}>
      <span className="badge-dot" />
      {label}
    </span>
  );
}
