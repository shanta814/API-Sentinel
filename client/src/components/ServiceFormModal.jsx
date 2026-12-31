import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

const DEFAULT_FORM = {
  name: "",
  url: "",
  description: "",
  expectedStatus: 200,
  slowThresholdMs: 1500,
  timeoutMs: 5000,
  failureThreshold: 2,
};

export default function ServiceFormModal({
  isOpen,
  editingService,
  onClose,
  onSubmit,
  saving,
  errorMessage,
  demoTargetUrl,
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (editingService) {
        setForm({
          name: editingService.name || "",
          url: editingService.url || "",
          description: editingService.description || "",
          expectedStatus: editingService.expectedStatus ?? 200,
          slowThresholdMs: editingService.slowThresholdMs ?? 1500,
          timeoutMs: editingService.timeoutMs ?? 5000,
          failureThreshold: editingService.failureThreshold ?? 2,
        });
      } else {
        setForm(DEFAULT_FORM);
      }
      setLocalError("");
    }
  }, [isOpen, editingService]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleUseDemoUrl() {
    setForm((prev) => ({
      ...prev,
      name: prev.name || "Demo Simulator API",
      url: demoTargetUrl || "http://127.0.0.1:5001/api/simulator/target",
      description: prev.description || "Built-in endpoint for testing healthy, slow & failed checks",
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setLocalError("Please enter a service name.");
      return;
    }
    if (!form.url.trim() || !/^https?:\/\//i.test(form.url.trim())) {
      setLocalError("Please enter a valid URL starting with http:// or https://.");
      return;
    }
    setLocalError("");
    onSubmit({
      name: form.name.trim(),
      url: form.url.trim(),
      description: form.description.trim(),
      expectedStatus: Number(form.expectedStatus),
      slowThresholdMs: Number(form.slowThresholdMs),
      timeoutMs: Number(form.timeoutMs),
      failureThreshold: Number(form.failureThreshold),
    });
  }

  const displayError = localError || errorMessage;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="service-modal-title">
            {editingService ? "Edit Service" : "Add Monitored Service"}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {displayError && <div className="alert alert-error">{displayError}</div>}

          <div className="form-group">
            <label htmlFor="service-name">Service Name *</label>
            <input
              id="service-name"
              name="name"
              type="text"
              placeholder="e.g. Payment Gateway API"
              value={form.name}
              onChange={handleChange}
              maxLength={80}
              required
            />
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="service-url">API Endpoint URL *</label>
              {!editingService && (
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={handleUseDemoUrl}
                >
                  Use built-in Demo API
                </button>
              )}
            </div>
            <input
              id="service-url"
              name="url"
              type="url"
              placeholder="https://example.com/health"
              value={form.url}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="service-desc">Description (optional)</label>
            <input
              id="service-desc"
              name="description"
              type="text"
              placeholder="Short note about what this endpoint does"
              value={form.description}
              onChange={handleChange}
              maxLength={240}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="expectedStatus">Expected Status</label>
              <input
                id="expectedStatus"
                name="expectedStatus"
                type="number"
                min={100}
                max={599}
                value={form.expectedStatus}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="failureThreshold">Incident Threshold</label>
              <input
                id="failureThreshold"
                name="failureThreshold"
                type="number"
                min={1}
                max={10}
                value={form.failureThreshold}
                onChange={handleChange}
              />
              <span className="field-hint">Consecutive failures</span>
            </div>

            <div className="form-group">
              <label htmlFor="slowThresholdMs">Slow Threshold (ms)</label>
              <input
                id="slowThresholdMs"
                name="slowThresholdMs"
                type="number"
                min={100}
                max={60000}
                value={form.slowThresholdMs}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeoutMs">Timeout (ms)</label>
              <input
                id="timeoutMs"
                name="timeoutMs"
                type="number"
                min={500}
                max={30000}
                value={form.timeoutMs}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : editingService ? "Save Changes" : "Add Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
