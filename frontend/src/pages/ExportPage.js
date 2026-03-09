/**
 * Project Argus — Export Page
 *
 * Allows analysts to trigger the Excel workbook download and review
 * what will be included in the export.
 *
 * Route: /export
 * API:   GET /api/export/excel  (streams an .xlsx blob)
 *        GET /api/companies     (for the pre-export summary)
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { downloadExcel, getCompanies } from "../api";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBanner from "../components/ErrorBanner";

// ─── What goes into the workbook (informational) ──────────────────────────────
const WORKBOOK_CONTENTS = [
  {
    sheet: "Portfolio Summary",
    icon: "📋",
    description: "One-row-per-company summary with segment, debt and note counts.",
  },
  {
    sheet: "Per-Company Tabs",
    icon: "🏢",
    description:
      "One worksheet per active company containing IS, cash flow, debt metrics, instruments, segments and notes.",
  },
  {
    sheet: "Data Dictionary",
    icon: "📖",
    description:
      "Definitions for every financial line item (Revenue, EBITDA, Net Debt, etc.).",
  },
];

const WORKBOOK_SECTIONS = [
  { icon: "📈", label: "Income Statement",      rows: "Revenue → EBITDA → EBITA" },
  { icon: "💵", label: "Cash Flow Statement",   rows: "OCF → Capex → Net Cash Flow" },
  { icon: "🏦", label: "Debt & Credit Metrics", rows: "Net Debt, ND/EBITDA, Interest Cover" },
  { icon: "🔀", label: "Business Segments",     rows: "Name + status" },
  { icon: "📊", label: "Debt Instruments",      rows: "Tranche, maturity, covenant" },
  { icon: "📝", label: "Intelligence Notes",    rows: "Date, type, author, commentary, actions" },
  { icon: "🚩", label: "Exceptions & Flags",    rows: "Placeholder for Phase 2 QA workflow" },
];

export default function ExportPage() {
  const [companies, setCompanies]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Load company list to show a preview of what will be exported
  useEffect(() => {
    getCompanies()
      .then(setCompanies)
      .catch(() => setError("Could not load company list. Is the API running?"))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError("");
    setDownloadSuccess(false);
    try {
      await downloadExcel();
      setDownloadSuccess(true);
      // Auto-clear success after 6 s
      setTimeout(() => setDownloadSuccess(false), 6000);
    } catch (err) {
      setDownloadError(
        err?.response?.data?.detail ||
        "Export failed. Ensure the backend is running and there is at least one active company."
      );
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading export page…" />;

  const activeCompanies = companies.filter((c) => c.is_active);
  const canExport = activeCompanies.length > 0;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy-900">Export</h1>
        <p className="text-gray-500 text-sm mt-1">
          Generate a professional Excel workbook for the entire active portfolio.
        </p>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onDismiss={() => setError("")} />
        </div>
      )}

      {/* ── Main download card ───────────────────────────────────────────── */}
      <div className="card p-8 mb-8 bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Icon */}
          <div className="w-16 h-16 flex-shrink-0 bg-white bg-opacity-10 rounded-xl flex items-center justify-center text-3xl">
            📥
          </div>

          {/* Description */}
          <div className="flex-1">
            <h2 className="text-lg font-bold mb-1">Project Argus — Portfolio Workbook</h2>
            <p className="text-navy-200 text-sm leading-relaxed">
              Professional-grade Excel file with one tab per active company, a Portfolio Summary
              sheet and a Data Dictionary. Formatted for immediate use in investor reports.
            </p>
            <div className="flex flex-wrap gap-3 mt-3">
              <span className="text-xs bg-white bg-opacity-10 rounded-full px-3 py-1">
                📊 {activeCompanies.length} active{" "}
                {activeCompanies.length === 1 ? "company" : "companies"}
              </span>
              <span className="text-xs bg-white bg-opacity-10 rounded-full px-3 py-1">
                🗂 {WORKBOOK_SECTIONS.length} sections per tab
              </span>
              <span className="text-xs bg-white bg-opacity-10 rounded-full px-3 py-1">
                📅 {new Date().toLocaleDateString("en-GB", {
                  day: "numeric", month: "short", year: "numeric"
                })}
              </span>
            </div>
          </div>

          {/* Download button */}
          <div className="flex-shrink-0 text-center">
            <button
              onClick={handleDownload}
              disabled={downloading || !canExport}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-sm transition-all
                ${canExport && !downloading
                  ? "bg-white text-navy-900 hover:bg-navy-50 shadow-lg hover:shadow-xl"
                  : "bg-white bg-opacity-20 text-white text-opacity-50 cursor-not-allowed"
                }`}
            >
              {downloading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"
                      className="opacity-25" />
                    <path fill="currentColor" className="opacity-75"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating…
                </>
              ) : (
                <>⬇️ Download .xlsx</>
              )}
            </button>
            {!canExport && (
              <p className="text-xs text-navy-300 mt-2">
                No active companies to export.{" "}
                <Link to="/companies" className="underline hover:text-white">Add one first</Link>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Status messages ──────────────────────────────────────────────── */}
      {downloadSuccess && (
        <div className="mb-6 flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 text-sm text-emerald-800">
          <span>✅</span>
          <span className="flex-1 font-medium">
            Export downloaded successfully! Check your downloads folder.
          </span>
          <button onClick={() => setDownloadSuccess(false)} className="text-emerald-500 hover:text-emerald-700">✕</button>
        </div>
      )}

      {downloadError && (
        <div className="mb-6">
          <ErrorBanner message={downloadError} onDismiss={() => setDownloadError("")} />
        </div>
      )}

      {/* ── Two-column layout: scope + contents ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        {/* Companies in scope */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
              Companies in Scope
            </h3>
            <span className="badge bg-emerald-100 text-emerald-800">
              {activeCompanies.length} active
            </span>
          </div>

          {activeCompanies.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <div className="text-3xl mb-2">🏢</div>
              <p className="text-sm text-gray-400">No active companies.</p>
              <Link to="/companies" className="inline-block mt-3 btn-secondary text-xs py-1.5 px-4">
                Add Company →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {activeCompanies.map((c, idx) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-xs text-gray-300 w-5 flex-shrink-0 text-right">{idx + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-navy-900 truncate">{c.legal_name}</div>
                    <div className="text-xs text-gray-400">
                      {c.common_name} · {c.currency} · {c.gaap_basis}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="badge bg-purple-100 text-purple-700">
                      {(c.segments || []).filter((s) => s.is_active).length} seg
                    </span>
                    <span className="badge bg-amber-100 text-amber-700">
                      {(c.debt_instruments || []).length} debt
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Workbook structure */}
        <div className="space-y-4">
          {/* Sheets */}
          <div className="card p-5">
            <h3 className="text-xs font-bold text-navy-900 uppercase tracking-widest mb-3 pb-2 border-b border-gray-100">
              Workbook Sheets
            </h3>
            <div className="space-y-3">
              {WORKBOOK_CONTENTS.map((sheet) => (
                <div key={sheet.sheet} className="flex items-start gap-3">
                  <span className="text-xl flex-shrink-0">{sheet.icon}</span>
                  <div>
                    <div className="text-sm font-semibold text-navy-900">{sheet.sheet}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{sheet.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Per-company sections */}
          <div className="card p-5">
            <h3 className="text-xs font-bold text-navy-900 uppercase tracking-widest mb-3 pb-2 border-b border-gray-100">
              Sections per Company Tab
            </h3>
            <div className="space-y-2">
              {WORKBOOK_SECTIONS.map((s) => (
                <div key={s.label} className="flex items-center gap-3">
                  <span className="text-base flex-shrink-0">{s.icon}</span>
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-navy-900">{s.label}</span>
                    <span className="text-xs text-gray-400 ml-2">{s.rows}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Notes / caveats ──────────────────────────────────────────────── */}
      <div className="card p-5 bg-blue-50 border-blue-100">
        <h3 className="text-xs font-bold text-blue-900 uppercase tracking-widest mb-2">
          ℹ️ Export Notes
        </h3>
        <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
          <li>Only <strong>active</strong> companies are included; archived companies are excluded.</li>
          <li>Financial data cells are pre-formatted and empty — fill them in Excel after download.</li>
          <li>Period columns span the current and next calendar year (Q1–Q4 + FY).</li>
          <li>The file is streamed directly from the API — no data is stored server-side.</li>
          <li>Workbook is formatted for Excel 2016+; LibreOffice Calc is also supported.</li>
        </ul>
      </div>
    </div>
  );
}
