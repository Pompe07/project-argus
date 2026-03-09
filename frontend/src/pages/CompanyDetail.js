/**
 * Project Argus — Company Detail Page
 *
 * Full drill-down view for a single portfolio company.
 * Tabs: Overview | Debt Instruments | Segments | Intelligence Notes
 *
 * Route: /companies/:id
 * Data: GET /api/companies/:id  +  GET /api/companies/:id/notes
 */

import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { getCompany, getNotes, updateCompany, deleteCompany } from "../api";
import AddNoteModal from "../components/AddNoteModal";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBanner from "../components/ErrorBanner";

// ─── Tab IDs ──────────────────────────────────────────────────────────────────
const TABS = [
  { id: "overview",  label: "Overview",             icon: "📋" },
  { id: "debt",      label: "Debt Instruments",      icon: "📊" },
  { id: "segments",  label: "Business Segments",     icon: "🔀" },
  { id: "notes",     label: "Intelligence Notes",    icon: "📝" },
];

// ─── Source-type colour map ────────────────────────────────────────────────────
const SOURCE_COLOURS = {
  meeting: "bg-blue-100 text-blue-800",
  call:    "bg-purple-100 text-purple-800",
  report:  "bg-amber-100 text-amber-800",
  other:   "bg-gray-100 text-gray-700",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(d) {
  if (!d) return "—";
  try { return format(typeof d === "string" ? parseISO(d) : d, "dd MMM yyyy"); }
  catch { return d; }
}

function formatDateTime(d) {
  if (!d) return "—";
  try { return format(typeof d === "string" ? parseISO(d) : d, "dd MMM yyyy HH:mm"); }
  catch { return d; }
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany]         = useState(null);
  const [notes, setNotes]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState("");
  const [activeTab, setActiveTab]     = useState("overview");
  const [showNoteModal, setShowNoteModal] = useState(false);

  // Edit-mode state for the overview panel
  const [editing, setEditing]         = useState(false);
  const [editForm, setEditForm]       = useState({});
  const [saving, setSaving]           = useState(false);
  const [saveError, setSaveError]     = useState("");

  // Archive / delete state
  const [archiving, setArchiving]     = useState(false);

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [comp, notesData] = await Promise.all([
        getCompany(id),
        getNotes(id),
      ]);
      setCompany(comp);
      setNotes(notesData);
    } catch (err) {
      if (err?.response?.status === 404) {
        setError("Company not found.");
      } else {
        setError("Failed to load company. Is the API running?");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Edit helpers ───────────────────────────────────────────────────────────
  const startEditing = () => {
    setEditForm({
      legal_name:  company.legal_name,
      common_name: company.common_name,
      aliases:     (company.aliases || []).join(", "),
      currency:    company.currency,
      units:       company.units,
      gaap_basis:  company.gaap_basis,
    });
    setSaveError("");
    setEditing(true);
  };

  const cancelEditing = () => { setEditing(false); setSaveError(""); };

  const handleSave = async () => {
    if (!editForm.legal_name?.trim() || !editForm.common_name?.trim()) {
      setSaveError("Legal Name and Common Name are required.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const payload = {
        ...editForm,
        aliases: editForm.aliases
          ? editForm.aliases.split(",").map((a) => a.trim()).filter(Boolean)
          : [],
      };
      const updated = await updateCompany(id, payload);
      setCompany(updated);
      setEditing(false);
    } catch (err) {
      setSaveError(err?.response?.data?.detail || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  // ── Archive handler ────────────────────────────────────────────────────────
  const handleArchive = async () => {
    if (!window.confirm(
      `Archive "${company.common_name}"? The company will be deactivated but all data is preserved.`
    )) return;
    setArchiving(true);
    try {
      await deleteCompany(id);
      navigate("/companies");
    } catch {
      setError("Failed to archive company.");
      setArchiving(false);
    }
  };

  // ── Note created callback ──────────────────────────────────────────────────
  const handleNoteCreated = (note) => {
    setNotes((prev) => [note, ...prev]);
  };

  // ── Loading / error guard ──────────────────────────────────────────────────
  if (loading) return <LoadingSpinner message="Loading company…" />;

  if (error) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <ErrorBanner message={error} />
        <div className="mt-4">
          <Link to="/companies" className="btn-secondary">← Back to Companies</Link>
        </div>
      </div>
    );
  }

  if (!company) return null;

  const activeSegments   = (company.segments || []).filter((s) => s.is_active);
  const inactiveSegments = (company.segments || []).filter((s) => !s.is_active);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* ── Breadcrumb & Header ──────────────────────────────────────────── */}
      <div className="mb-6">
        <nav className="text-xs text-gray-400 mb-2 flex items-center gap-1">
          <Link to="/companies" className="hover:text-navy-700">Companies</Link>
          <span>›</span>
          <span className="text-gray-600 font-medium">{company.common_name}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-navy-900">{company.legal_name}</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Common name: <strong>{company.common_name}</strong>
              {(company.aliases || []).length > 0 && (
                <> · Aliases: <span className="italic">{company.aliases.join(", ")}</span></>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {company.is_active ? (
              <span className="badge-active">Active</span>
            ) : (
              <span className="badge-inactive">Archived</span>
            )}

            {!editing && company.is_active && (
              <>
                <button onClick={startEditing} className="btn-secondary text-xs py-1.5 px-3">
                  ✏️ Edit
                </button>
                <button
                  onClick={handleArchive}
                  disabled={archiving}
                  className="btn-ghost text-xs py-1.5 px-3 text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  {archiving ? "Archiving…" : "🗄 Archive"}
                </button>
              </>
            )}

            {editing && (
              <>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-primary text-xs py-1.5 px-4"
                >
                  {saving ? "Saving…" : "💾 Save"}
                </button>
                <button
                  onClick={cancelEditing}
                  disabled={saving}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>

        {saveError && (
          <div className="mt-3">
            <ErrorBanner message={saveError} onDismiss={() => setSaveError("")} />
          </div>
        )}
      </div>

      {/* ── Metric chips ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 mb-6">
        <MetaChip label="Currency"   value={company.currency}          color="bg-blue-50  text-blue-700" />
        <MetaChip label="Units"      value={company.units}             color="bg-purple-50 text-purple-700" />
        <MetaChip label="GAAP"       value={company.gaap_basis}        color="bg-amber-50  text-amber-700" />
        <MetaChip label="Segments"   value={activeSegments.length}     color="bg-emerald-50 text-emerald-700" />
        <MetaChip label="Debt Instr" value={(company.debt_instruments || []).length} color="bg-red-50 text-red-700" />
        <MetaChip label="Notes"      value={notes.length}              color="bg-indigo-50 text-indigo-700" />
        <MetaChip label="Created"    value={formatDate(company.created_at)} color="bg-gray-50 text-gray-600" />
      </div>

      {/* ── Tab bar ──────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-0 border-b border-gray-200 mb-6 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id ? "tab-btn-active" : "tab-btn-inactive"}
          >
            <span className="mr-1.5">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab panels ───────────────────────────────────────────────────── */}

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div>
          {editing ? (
            <EditOverviewForm form={editForm} onChange={setEditForm} />
          ) : (
            <OverviewPanel company={company} />
          )}
        </div>
      )}

      {/* DEBT INSTRUMENTS */}
      {activeTab === "debt" && (
        <DebtPanel instruments={company.debt_instruments || []} />
      )}

      {/* SEGMENTS */}
      {activeTab === "segments" && (
        <SegmentsPanel
          activeSegments={activeSegments}
          inactiveSegments={inactiveSegments}
        />
      )}

      {/* NOTES */}
      {activeTab === "notes" && (
        <NotesPanel
          notes={notes}
          companyId={id}
          onAddNote={() => setShowNoteModal(true)}
        />
      )}

      {/* Add Note Modal */}
      <AddNoteModal
        isOpen={showNoteModal}
        onClose={() => setShowNoteModal(false)}
        companyId={id}
        onCreated={handleNoteCreated}
      />
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Small label+value chip in the header area */
function MetaChip({ label, value, color }) {
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-transparent ${color}`}>
      <span className="text-gray-400 font-normal">{label}:</span>
      <span className="capitalize">{value}</span>
    </div>
  );
}

/** Read-only overview panel */
function OverviewPanel({ company }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Core details */}
      <div className="card p-6">
        <h3 className="text-xs font-bold text-navy-900 uppercase tracking-widest mb-4 pb-2 border-b border-gray-100">
          Company Details
        </h3>
        <dl className="space-y-3">
          <DetailRow label="Legal Name"   value={company.legal_name} />
          <DetailRow label="Common Name"  value={company.common_name} />
          <DetailRow
            label="Aliases"
            value={(company.aliases || []).length > 0
              ? company.aliases.join(", ")
              : <span className="text-gray-400 italic">None</span>
            }
          />
          <DetailRow label="Currency"     value={company.currency} />
          <DetailRow label="Units"        value={<span className="capitalize">{company.units}</span>} />
          <DetailRow label="GAAP Basis"   value={company.gaap_basis} />
          <DetailRow
            label="Status"
            value={
              company.is_active
                ? <span className="badge-active">Active</span>
                : <span className="badge-inactive">Archived</span>
            }
          />
          <DetailRow label="Created"      value={formatDateTime(company.created_at)} />
        </dl>
      </div>

      {/* Summary cards */}
      <div className="space-y-4">
        <SummaryCard
          title="Business Segments"
          count={(company.segments || []).filter((s) => s.is_active).length}
          icon="🔀"
          colour="bg-purple-50"
          textColour="text-purple-800"
          description="Active business divisions"
        />
        <SummaryCard
          title="Debt Instruments"
          count={(company.debt_instruments || []).length}
          icon="📊"
          colour="bg-amber-50"
          textColour="text-amber-800"
          description="Registered loan / bond tranches"
        />
        <SummaryCard
          title="Intelligence Notes"
          count={(company.notes?.length) ?? 0}
          icon="📝"
          colour="bg-indigo-50"
          textColour="text-indigo-800"
          description="Meeting notes, calls and reports"
        />
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="w-32 flex-shrink-0 text-xs font-semibold text-gray-400 uppercase tracking-wide">
        {label}
      </dt>
      <dd className="text-sm text-gray-800">{value ?? "—"}</dd>
    </div>
  );
}

function SummaryCard({ title, count, icon, colour, textColour, description }) {
  return (
    <div className={`card p-5 ${colour} flex items-center gap-4`}>
      <span className="text-3xl">{icon}</span>
      <div>
        <div className={`text-2xl font-bold ${textColour}`}>{count}</div>
        <div className="text-xs font-semibold text-gray-600">{title}</div>
        <div className="text-xs text-gray-400 mt-0.5">{description}</div>
      </div>
    </div>
  );
}

/** Editable overview form */
function EditOverviewForm({ form, onChange }) {
  const set = (field, value) => onChange((prev) => ({ ...prev, [field]: value }));
  return (
    <div className="card p-6 max-w-2xl">
      <h3 className="text-xs font-bold text-navy-900 uppercase tracking-widest mb-4 pb-2 border-b border-gray-100">
        Edit Company Details
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="form-label">Legal Name *</label>
          <input className="form-input" value={form.legal_name || ""}
            onChange={(e) => set("legal_name", e.target.value)} />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="form-label">Common Name *</label>
          <input className="form-input" value={form.common_name || ""}
            onChange={(e) => set("common_name", e.target.value)} />
        </div>
        <div className="col-span-2">
          <label className="form-label">Aliases (comma separated)</label>
          <input className="form-input" value={form.aliases || ""}
            onChange={(e) => set("aliases", e.target.value)}
            placeholder="e.g. Acme Corp, Acme Group" />
        </div>
        <div>
          <label className="form-label">Currency</label>
          <select className="form-select" value={form.currency || "EUR"}
            onChange={(e) => set("currency", e.target.value)}>
            <option value="EUR">EUR — Euro</option>
            <option value="GBP">GBP — British Pound</option>
            <option value="USD">USD — US Dollar</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="form-label">Units</label>
          <select className="form-select" value={form.units || "millions"}
            onChange={(e) => set("units", e.target.value)}>
            <option value="millions">Millions</option>
            <option value="thousands">Thousands</option>
          </select>
        </div>
        <div>
          <label className="form-label">GAAP Basis</label>
          <select className="form-select" value={form.gaap_basis || "IFRS"}
            onChange={(e) => set("gaap_basis", e.target.value)}>
            <option value="IFRS">IFRS</option>
            <option value="Local GAAP">Local GAAP</option>
            <option value="US GAAP">US GAAP</option>
          </select>
        </div>
      </div>
    </div>
  );
}

/** Debt instruments tab */
function DebtPanel({ instruments }) {
  if (instruments.length === 0) {
    return (
      <EmptyState icon="📊" title="No debt instruments recorded"
        message="Debt instruments are added when creating or editing a company." />
    );
  }
  return (
    <div className="card overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
        <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
          Debt Instruments ({instruments.length})
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Tranche</th>
              <th>Maturity</th>
              <th>Currency</th>
              <th>Interest Type</th>
              <th>Amortisation</th>
              <th>Covenant Definition</th>
            </tr>
          </thead>
          <tbody>
            {instruments.map((di, idx) => (
              <tr key={di.id ?? idx}>
                <td className="font-semibold text-navy-900">{di.instrument_name}</td>
                <td>{di.tranche || <span className="text-gray-400">—</span>}</td>
                <td>{formatDate(di.maturity_date)}</td>
                <td>
                  <span className="badge bg-gray-100 text-gray-700">{di.currency}</span>
                </td>
                <td>
                  {di.interest_type ? (
                    <span className={`badge ${
                      di.interest_type === "Fixed"    ? "bg-blue-100 text-blue-800"   :
                      di.interest_type === "Floating" ? "bg-emerald-100 text-emerald-800" :
                      di.interest_type === "PIK"      ? "bg-red-100 text-red-800"     :
                      "bg-gray-100 text-gray-700"
                    }`}>
                      {di.interest_type}
                    </span>
                  ) : <span className="text-gray-400">—</span>}
                </td>
                <td>{di.amortization_style || <span className="text-gray-400">—</span>}</td>
                <td className="text-xs text-gray-500 max-w-xs truncate" title={di.covenant_definition}>
                  {di.covenant_definition || <span className="text-gray-400">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Business segments tab */
function SegmentsPanel({ activeSegments, inactiveSegments }) {
  const all = [...activeSegments, ...inactiveSegments];
  if (all.length === 0) {
    return (
      <EmptyState icon="🔀" title="No segments recorded"
        message="Business segments are added when creating a company." />
    );
  }
  return (
    <div className="space-y-4">
      <div className="card overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
            Business Segments
          </h2>
          <div className="flex gap-2">
            <span className="badge bg-emerald-100 text-emerald-800">{activeSegments.length} active</span>
            {inactiveSegments.length > 0 && (
              <span className="badge bg-gray-100 text-gray-600">{inactiveSegments.length} inactive</span>
            )}
          </div>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Segment Name</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {all.map((seg, idx) => (
              <tr key={seg.id ?? idx}>
                <td className="text-gray-400 text-xs">{idx + 1}</td>
                <td className="font-medium text-navy-900">{seg.segment_name}</td>
                <td>
                  {seg.is_active
                    ? <span className="badge-active">Active</span>
                    : <span className="badge-inactive">Inactive</span>
                  }
                </td>
                <td className="text-xs text-gray-400">{formatDateTime(seg.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Intelligence notes tab */
function NotesPanel({ notes, companyId, onAddNote }) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");

  const filtered = notes.filter((n) => {
    const matchType = filterType === "all" || n.source_type === filterType;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      n.content.toLowerCase().includes(q) ||
      (n.author || "").toLowerCase().includes(q) ||
      (n.tags || []).some((t) => t.toLowerCase().includes(q)) ||
      (n.action_items || "").toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  return (
    <div>
      {/* Controls bar */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="search"
          className="form-input w-60"
          placeholder="Search notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select w-40"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">All types</option>
          <option value="meeting">Meeting</option>
          <option value="call">Call</option>
          <option value="report">Report</option>
          <option value="other">Other</option>
        </select>
        <span className="text-xs text-gray-400 ml-auto">
          {filtered.length} of {notes.length} notes
        </span>
        <button onClick={onAddNote} className="btn-primary text-xs py-1.5 px-4 flex items-center gap-1">
          + Add Note
        </button>
      </div>

      {notes.length === 0 ? (
        <EmptyState icon="📝" title="No notes yet"
          message="Click 'Add Note' to record meeting notes, call summaries and reports."
          action={<button onClick={onAddNote} className="btn-primary mt-4 text-xs py-2 px-5">+ Add First Note</button>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState icon="🔍" title="No matching notes"
          message="Try adjusting your search or filter." />
      ) : (
        <div className="space-y-4">
          {filtered.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Single note card */
function NoteCard({ note }) {
  const [expanded, setExpanded] = useState(false);
  const typeCls = SOURCE_COLOURS[note.source_type] || SOURCE_COLOURS.other;
  const MAX_CHARS = 320;
  const isLong = note.content.length > MAX_CHARS;

  return (
    <div className="card p-5 hover:shadow-md transition-shadow">
      {/* Header row */}
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <span className={`badge ${typeCls} capitalize`}>{note.source_type}</span>
        <span className="text-xs font-semibold text-gray-700">
          {formatDate(note.date)}
        </span>
        {note.author && (
          <span className="text-xs text-gray-500">by <strong>{note.author}</strong></span>
        )}
        {(note.tags || []).map((tag) => (
          <span key={tag} className="badge bg-navy-50 text-navy-700 font-normal">
            #{tag}
          </span>
        ))}
        <span className="ml-auto text-xs text-gray-300">
          {formatDateTime(note.created_at)}
        </span>
      </div>

      {/* Commentary */}
      <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
        {isLong && !expanded
          ? <>{note.content.slice(0, MAX_CHARS)}<span className="text-gray-400">…</span></>
          : note.content
        }
      </div>
      {isLong && (
        <button
          className="text-xs text-navy-600 font-semibold mt-1 hover:text-navy-900"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}

      {/* Action items */}
      {note.action_items && (
        <div className="mt-3 bg-amber-50 border border-amber-200 rounded-md px-4 py-2">
          <div className="text-xs font-bold text-amber-700 uppercase tracking-wide mb-1">
            ⚡ Action Items
          </div>
          <p className="text-xs text-amber-900 whitespace-pre-wrap">{note.action_items}</p>
        </div>
      )}
    </div>
  );
}

/** Generic empty state */
function EmptyState({ icon, title, message, action }) {
  return (
    <div className="card p-12 flex flex-col items-center text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-base font-semibold text-gray-700 mb-1">{title}</h3>
      <p className="text-sm text-gray-400 max-w-sm">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
