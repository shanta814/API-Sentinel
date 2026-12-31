import React, { useState, useEffect, useCallback } from "react";
import { Plus, Play, Pencil, Trash2, RefreshCw } from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import ServiceFormModal from "../components/ServiceFormModal.jsx";
import SimulatorPanel from "../components/SimulatorPanel.jsx";
import {
  fetchServices,
  createService,
  updateService,
  deleteService,
  checkServiceNow,
  checkAllServicesNow,
  fetchSimulatorStatus,
  setSimulatorMode,
  getErrorMessage,
} from "../api/client.js";
import { formatDateTime, formatResponseTime } from "../utils/formatters.js";

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [simulator, setSimulator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingId, setCheckingId] = useState(null);
  const [checkingAll, setCheckingAll] = useState(false);
  const [simBusy, setSimBusy] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    try {
      setError("");
      const [serviceList, simState] = await Promise.all([
        fetchServices(),
        fetchSimulatorStatus(),
      ]);
      setServices(serviceList);
      setSimulator(simState);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load services."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const hasDemoService = services.some((s) =>
    s.url.includes("/api/simulator/target")
  );

  function openAddModal() {
    setEditingService(null);
    setModalError("");
    setModalOpen(true);
  }

  function openEditModal(service) {
    setEditingService(service);
    setModalError("");
    setModalOpen(true);
  }

  async function handleSaveService(payload) {
    setSaving(true);
    setModalError("");
    setNotice("");
    try {
      if (editingService) {
        await updateService(editingService._id, payload);
        setNotice(`Updated "${payload.name}".`);
      } else {
        await createService(payload);
        setNotice(`Added "${payload.name}". Click Check Now to run its first health check.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setModalError(getErrorMessage(err, "Failed to save service."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service) {
    const confirmed = window.confirm(
      `Delete "${service.name}" and its associated monitoring logs and incidents?`
    );
    if (!confirmed) return;

    setError("");
    setNotice("");
    try {
      await deleteService(service._id);
      setNotice(`Deleted "${service.name}".`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete service."));
    }
  }

  async function handleCheckNow(service) {
    setCheckingId(service._id);
    setError("");
    setNotice("");
    try {
      const result = await checkServiceNow(service._id);
      const { log, incident } = result;
      let msg = `Checked "${service.name}": ${log.status.toUpperCase()} (${formatResponseTime(
        log.responseTimeMs
      )}${log.statusCode ? `, HTTP ${log.statusCode}` : ""}).`;

      if (incident && log.status === "failing") {
        msg += ` Incident ${incident.status} (failure count: ${incident.failureCount}).`;
      } else if (incident && incident.recoveryDetected) {
        msg += ` Recovery detected on active incident — ready to resolve.`;
      }

      setNotice(msg);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, `Failed to check "${service.name}".`));
    } finally {
      setCheckingId(null);
    }
  }

  async function handleCheckAll() {
    setCheckingAll(true);
    setError("");
    setNotice("");
    try {
      const res = await checkAllServicesNow();
      setNotice(`Completed checks for ${res.checkedCount} service(s).`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to check all services."));
    } finally {
      setCheckingAll(false);
    }
  }

  async function handleSwitchSimulator(mode) {
    setSimBusy(true);
    setError("");
    setNotice("");
    try {
      const updated = await setSimulatorMode(mode);
      setSimulator(updated);
      setNotice(`Demo Simulator switched to "${mode}" mode. Now click Check Now on the Demo Service.`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to change simulator mode."));
    } finally {
      setSimBusy(false);
    }
  }

  async function handleAddDemoService() {
    if (!simulator?.targetUrl) return;
    setSimBusy(true);
    setError("");
    setNotice("");
    try {
      await createService({
        name: "Demo Simulator API",
        url: simulator.targetUrl,
        description: "Built-in demo endpoint for testing healthy, slow, and failing responses",
        expectedStatus: 200,
        slowThresholdMs: 1500,
        timeoutMs: 5000,
        failureThreshold: 2,
      });
      setNotice("Registered Demo Simulator API. Switch its mode above and click Check Now.");
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to register demo service."));
    } finally {
      setSimBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Services</h1>
          <p className="page-subtitle">
            Register APIs to monitor, trigger live health checks, and test failure scenarios.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadData}
            disabled={checkingAll}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCheckAll}
            disabled={checkingAll || services.length === 0}
          >
            <Play size={15} />
            {checkingAll ? "Checking..." : "Check All"}
          </button>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={16} />
            Add Service
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <SimulatorPanel
        simulator={simulator}
        busy={simBusy}
        hasDemoService={hasDemoService}
        onSwitchMode={handleSwitchSimulator}
        onAddDemoService={handleAddDemoService}
      />

      <section className="card">
        {loading ? (
          <div className="state-box">Loading services...</div>
        ) : services.length === 0 ? (
          <div className="empty-state">
            <h3>No services registered yet</h3>
            <p className="muted-text">
              Add an API endpoint manually or register the built-in Demo Simulator API above.
            </p>
            <button type="button" className="btn btn-primary" onClick={openAddModal}>
              <Plus size={16} />
              Add Your First Service
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Status</th>
                  <th>HTTP</th>
                  <th>Response Time</th>
                  <th>Failures</th>
                  <th>Last Checked</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service._id}>
                    <td>
                      <div className="service-name-cell">{service.name}</div>
                      <div className="service-url-cell">{service.url}</div>
                      {service.lastError && service.status === "failing" && (
                        <div className="service-err-hint">{service.lastError}</div>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={service.status} />
                    </td>
                    <td className="mono">{service.lastStatusCode ?? "—"}</td>
                    <td className="mono">{formatResponseTime(service.lastResponseTimeMs)}</td>
                    <td className="mono">
                      {service.consecutiveFailures}/{service.failureThreshold}
                    </td>
                    <td className="muted-text">{formatDateTime(service.lastCheckedAt)}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleCheckNow(service)}
                          disabled={checkingId === service._id || checkingAll}
                        >
                          <Play size={13} />
                          {checkingId === service._id ? "Checking..." : "Check Now"}
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit service"
                          aria-label={`Edit ${service.name}`}
                          onClick={() => openEditModal(service)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          title="Delete service"
                          aria-label={`Delete ${service.name}`}
                          onClick={() => handleDelete(service)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ServiceFormModal
        isOpen={modalOpen}
        editingService={editingService}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveService}
        saving={saving}
        errorMessage={modalError}
        demoTargetUrl={simulator?.targetUrl}
      />
    </div>
  );
}
