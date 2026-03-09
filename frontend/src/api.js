/**
 * Project Argus — API client
 * All calls go through axios with a base URL pointing at the FastAPI backend.
 */

import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// ─── Companies ────────────────────────────────────────────────────────────────

export const getCompanies = (includeInactive = false) =>
  api.get(`/api/companies?include_inactive=${includeInactive}`).then((r) => r.data);

export const getCompany = (id) =>
  api.get(`/api/companies/${id}`).then((r) => r.data);

export const createCompany = (payload) =>
  api.post("/api/companies", payload).then((r) => r.data);

export const updateCompany = (id, payload) =>
  api.put(`/api/companies/${id}`, payload).then((r) => r.data);

export const deleteCompany = (id) =>
  api.delete(`/api/companies/${id}`).then((r) => r.data);

// ─── Segments ─────────────────────────────────────────────────────────────────

export const addSegment = (companyId, payload) =>
  api.post(`/api/companies/${companyId}/segments`, payload).then((r) => r.data);

// ─── Debt Instruments ─────────────────────────────────────────────────────────

export const addDebtInstrument = (companyId, payload) =>
  api.post(`/api/companies/${companyId}/debt-instruments`, payload).then((r) => r.data);

// ─── Notes ────────────────────────────────────────────────────────────────────

export const getNotes = (companyId) =>
  api.get(`/api/companies/${companyId}/notes`).then((r) => r.data);

export const addNote = (companyId, payload) =>
  api.post(`/api/companies/${companyId}/notes`, payload).then((r) => r.data);

// ─── Export ──────────────────────────────────────────────────────────────────

export const downloadExcel = async () => {
  const response = await api.get("/api/export/excel", { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  const contentDisposition = response.headers["content-disposition"] || "";
  const filenameMatch = contentDisposition.match(/filename=(.+)/);
  const filename = filenameMatch
    ? filenameMatch[1]
    : `Project_Argus_${new Date().toISOString().slice(0, 10)}.xlsx`;
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// ─── Health ───────────────────────────────────────────────────────────────────

export const getHealth = () =>
  api.get("/api/health").then((r) => r.data);

export default api;
