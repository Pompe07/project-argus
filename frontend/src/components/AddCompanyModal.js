import React, { useState } from "react";
import Modal from "./Modal";
import { createCompany } from "../api";

const EMPTY_SEGMENT = { segment_name: "" };
const EMPTY_DEBT = {
  instrument_name: "",
  tranche: "",
  maturity_date: "",
  currency: "EUR",
  interest_type: "",
  amortization_style: "",
};

export default function AddCompanyModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState({
    legal_name: "",
    common_name: "",
    aliases: "",
    currency: "EUR",
    units: "millions",
    gaap_basis: "IFRS",
  });
  const [segments, setSegments] = useState([{ ...EMPTY_SEGMENT }]);
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateForm = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // ── Segment helpers ──────────────────────────────────────────────────────
  const updateSegment = (idx, field, value) => {
    const next = [...segments];
    next[idx] = { ...next[idx], [field]: value };
    setSegments(next);
  };
  const addSegmentRow = () => setSegments((prev) => [...prev, { ...EMPTY_SEGMENT }]);
  const removeSegmentRow = (idx) =>
    setSegments((prev) => prev.filter((_, i) => i !== idx));

  // ── Debt helpers ─────────────────────────────────────────────────────────
  const updateDebt = (idx, field, value) => {
    const next = [...debts];
    next[idx] = { ...next[idx], [field]: value };
    setDebts(next);
  };
  const addDebtRow = () => setDebts((prev) => [...prev, { ...EMPTY_DEBT }]);
  const removeDebtRow = (idx) =>
    setDebts((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.legal_name.trim() || !form.common_name.trim()) {
      setError("Legal Name and Common Name are required.");
      return;
    }
    setLoading(true);
    try {
      const aliasArray = form.aliases
        ? form.aliases.split(",").map((a) => a.trim()).filter(Boolean)
        : [];
      const payload = {
        ...form,
        aliases: aliasArray,
        segments: segments
          .filter((s) => s.segment_name.trim())
          .map((s) => ({ segment_name: s.segment_name.trim(), is_active: true })),
        debt_instruments: debts
          .filter((d) => d.instrument_name.trim())
          .map((d) => ({
            ...d,
            maturity_date: d.maturity_date || null,
          })),
      };
      const created = await createCompany(payload);
      onCreated(created);
      handleClose();
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to create company. Check the API is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setForm({ legal_name: "", common_name: "", aliases: "", currency: "EUR", units: "millions", gaap_basis: "IFRS" });
    setSegments([{ ...EMPTY_SEGMENT }]);
    setDebts([]);
    setError("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Company" size="lg">
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ── Core Details ──────────────────────────────────────────────── */}
        <div>
          <h3 className="text-xs font-bold text-navy-900 uppercase tracking-widest mb-3 pb-1 border-b border-gray-200">
            Company Details
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="form-label">Legal Name *</label>
              <input
                className="form-input"
                value={form.legal_name}
                onChange={(e) => updateForm("legal_name", e.target.value)}
                placeholder="e.g. Acme Holdings S.à r.l."
                required
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="form-label">Common Name *</label>
              <input
                className="form-input"
                value={form.common_name}
                onChange={(e) => updateForm("common_name", e.target.value)}
                placeholder="e.g. Acme"
                required
              />
            </div>
            <div className="col-span-2">
              <label className="form-label">Aliases (comma separated)</label>
              <input
                className="form-input"
                value={form.aliases}
                onChange={(e) => updateForm("aliases", e.target.value)}
                placeholder="e.g. Acme Corp, Acme Group"
              />
            </div>
            <div>
              <label className="form-label">Currency</label>
              <select className="form-select" value={form.currency} onChange={(e) => updateForm("currency", e.target.value)}>
                <option value="EUR">EUR — Euro</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="USD">USD — US Dollar</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="form-label">Units</label>
              <select className="form-select" value={form.units} onChange={(e) => updateForm("units", e.target.value)}>
                <option value="millions">Millions</option>
                <option value="thousands">Thousands</option>
              </select>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="form-label">GAAP Basis</label>
              <select className="form-select" value={form.gaap_basis} onChange={(e) => updateForm("gaap_basis", e.target.value)}>
                <option value="IFRS">IFRS</option>
                <option value="Local GAAP">Local GAAP</option>
                <option value="US GAAP">US GAAP</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Segments ──────────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3 pb-1 border-b border-gray-200">
            <h3 className="text-xs font-bold text-navy-900 uppercase tracking-widest">
              Business Segments
            </h3>
            <button
              type="button"
              onClick={addSegmentRow}
              className="text-xs text-navy-600 font-semibold hover:text-navy-900 flex items-center gap-1"
            >
              + Add Segment
            </button>
          </div>
          <div className="space-y-2">
            {segments.map((seg, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  className="form-input flex-1"
                  value={seg.segment_name}
                  onChange={(e) => updateSegment(idx, "segment_name", e.target.value)}
                  placeholder="e.g. Software Division"
                />
                {segments.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSegmentRow(idx)}
                    className="text-red-400 hover:text-red-600 text-sm px-2"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Debt Instruments ──────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3 pb-1 border-b border-gray-200">
            <h3 className="text-xs font-bold text-navy-900 uppercase tracking-widest">
              Debt Instruments
            </h3>
            <button
              type="button"
              onClick={addDebtRow}
              className="text-xs text-navy-600 font-semibold hover:text-navy-900 flex items-center gap-1"
            >
              + Add Instrument
            </button>
          </div>
          {debts.length === 0 && (
            <p className="text-xs text-gray-400 italic">No debt instruments added yet.</p>
          )}
          <div className="space-y-3">
            {debts.map((di, idx) => (
              <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-navy-700">Instrument {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeDebtRow(idx)}
                    className="text-red-400 hover:text-red-600 text-xs"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="form-label text-xs">Name</label>
                    <input className="form-input text-xs py-1.5" value={di.instrument_name}
                      onChange={(e) => updateDebt(idx, "instrument_name", e.target.value)}
                      placeholder="e.g. Senior Secured TLB" />
                  </div>
                  <div>
                    <label className="form-label text-xs">Tranche</label>
                    <input className="form-input text-xs py-1.5" value={di.tranche}
                      onChange={(e) => updateDebt(idx, "tranche", e.target.value)}
                      placeholder="e.g. Term Loan B" />
                  </div>
                  <div>
                    <label className="form-label text-xs">Maturity Date</label>
                    <input type="date" className="form-input text-xs py-1.5" value={di.maturity_date}
                      onChange={(e) => updateDebt(idx, "maturity_date", e.target.value)} />
                  </div>
                  <div>
                    <label className="form-label text-xs">Currency</label>
                    <select className="form-select text-xs py-1.5" value={di.currency}
                      onChange={(e) => updateDebt(idx, "currency", e.target.value)}>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label text-xs">Interest Type</label>
                    <select className="form-select text-xs py-1.5" value={di.interest_type}
                      onChange={(e) => updateDebt(idx, "interest_type", e.target.value)}>
                      <option value="">Select…</option>
                      <option value="Fixed">Fixed</option>
                      <option value="Floating">Floating</option>
                      <option value="PIK">PIK</option>
                      <option value="Cash / PIK Toggle">Cash / PIK Toggle</option>
                    </select>
                  </div>
                  <div>
                    <label className="form-label text-xs">Amortisation</label>
                    <select className="form-select text-xs py-1.5" value={di.amortization_style}
                      onChange={(e) => updateDebt(idx, "amortization_style", e.target.value)}>
                      <option value="">Select…</option>
                      <option value="Bullet">Bullet</option>
                      <option value="Amortising">Amortising</option>
                      <option value="PIK Rollup">PIK Rollup</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Submit ─────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-200">
          <button type="button" onClick={handleClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary min-w-[140px]">
            {loading ? "Creating…" : "Create Company"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
