import React from "react";
import { FlaskConical, PlusCircle } from "lucide-react";

const MODES = [
  { id: "healthy", label: "Healthy (200 OK)", className: "sim-btn-healthy" },
  { id: "slow", label: "Slow (~2s delay)", className: "sim-btn-slow" },
  { id: "failing", label: "Failing (503 Error)", className: "sim-btn-failing" },
];

export default function SimulatorPanel({
  simulator,
  busy,
  hasDemoService,
  onSwitchMode,
  onAddDemoService,
}) {
  if (!simulator) return null;

  return (
    <section className="card simulator-card">
      <div className="simulator-header">
        <div className="simulator-title-row">
          <div className="simulator-icon">
            <FlaskConical size={18} />
          </div>
          <div>
            <h3>Demo Failure Simulator</h3>
            <p className="muted-text">
              Target URL: <code>{simulator.targetUrl}</code> — switch response behavior, then click{" "}
              <strong>Check Now</strong> to observe detection, incidents, and recovery.
            </p>
          </div>
        </div>

        {!hasDemoService && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onAddDemoService}
            disabled={busy}
          >
            <PlusCircle size={15} />
            Register Demo Service
          </button>
        )}
      </div>

      <div className="sim-btn-group">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            disabled={busy}
            onClick={() => onSwitchMode(m.id)}
            className={`sim-btn ${m.className} ${simulator.mode === m.id ? "is-active" : ""}`}
          >
            {m.label}
          </button>
        ))}
      </div>
    </section>
  );
}
