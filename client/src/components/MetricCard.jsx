import React from "react";

export default function MetricCard({ label, value, helper, icon: Icon, tone = "neutral" }) {
  return (
    <div className={`metric-card tone-${tone}`}>
      <div className="metric-top">
        <span className="metric-label">{label}</span>
        {Icon && (
          <div className="metric-icon">
            <Icon size={17} />
          </div>
        )}
      </div>
      <div className="metric-value">{value}</div>
      {helper && <div className="metric-helper">{helper}</div>}
    </div>
  );
}
