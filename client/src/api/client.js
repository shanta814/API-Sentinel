import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getErrorMessage(error, fallback = "Something went wrong.") {
  return error?.response?.data?.message || error?.message || fallback;
}

// Health
export const fetchHealth = async () => (await api.get("/health")).data;

// Dashboard
export const fetchDashboard = async () => (await api.get("/dashboard")).data;

// Services
export const fetchServices = async () => (await api.get("/services")).data.services;
export const createService = async (payload) => (await api.post("/services", payload)).data.service;
export const updateService = async (id, payload) =>
  (await api.put(`/services/${id}`, payload)).data.service;
export const deleteService = async (id) => (await api.delete(`/services/${id}`)).data;
export const checkServiceNow = async (id) => (await api.post(`/services/${id}/check`)).data;
export const checkAllServicesNow = async () => (await api.post("/services/check-all")).data;

// Incidents
export const fetchIncidents = async (status = "all") => {
  const params = status && status !== "all" ? { status } : {};
  return (await api.get("/incidents", { params })).data;
};
export const acknowledgeIncident = async (id) =>
  (await api.patch(`/incidents/${id}/acknowledge`)).data.incident;
export const resolveIncident = async (id, resolutionNote = "") =>
  (await api.patch(`/incidents/${id}/resolve`, { resolutionNote })).data.incident;

// Monitoring history logs
export const fetchLogs = async ({ serviceId = "", status = "", limit = 50 } = {}) => {
  const params = { limit };
  if (serviceId) params.serviceId = serviceId;
  if (status && status !== "all") params.status = status;
  return (await api.get("/logs", { params })).data.logs;
};

// Built-in simulator
export const fetchSimulatorStatus = async () => (await api.get("/simulator/status")).data;
export const setSimulatorMode = async (mode) =>
  (await api.post("/simulator/mode", { mode })).data;

export default api;
