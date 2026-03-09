import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { getCompanies, deleteCompany } from "../api";
import AddCompanyModal from "../components/AddCompanyModal";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBanner from "../components/ErrorBanner";

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCompanies(includeInactive);
      setCompanies(data);
    } catch {
      setError("Failed to load companies. Ensure the API is running at localhost:8000.");
    } finally {
      setLoading(false);
    }
  }, [includeInactive]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleCreated = (company) => {
    setCompanies((prev) => [company, ...prev]);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Archive "${name}"? The company will be deactivated but data preserved.`)) return;
    setDeleting(id);
    try {
      await deleteCompany(id);
      if (!includeInactive) {
        setCompanies((prev) => prev.filter((c) => c.id !== id));
      } else {
        setCompanies((prev) =>
          prev.map((c) => (c.id === id ? { ...c, is_active: false } : c))
        );
      }
    } catch {
      setError("Failed to archive company.");
    } finally {
      setDeleting(null);
    }
  };

  const filtered = companies.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.legal_name.toLowerCase().includes(q) ||
      c.common_name.toLowerCase().includes(q) ||
      (c.aliases || []).some((a) => a.toLowerCase().includes(q))
    );
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Companies</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage portfolio companies, segments and debt instruments.
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <span>+</span> Add Company
        </button>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} onDismiss={() => setError("")} />
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="search"
          className="form-input w-72"
          placeholder="Search companies…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
          <input
            type="checkbox"
            className="rounded"
            checked={includeInactive}
            onChange={(e) => setIncludeInactive(e.target.checked)}
          />
          Show archived
        </label>
        <span className="text-xs text-gray-400 ml-auto">
          {filtered.length} of {companies.length} companies
        </span>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading companies…" />
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center text-gray-400">
          {companies.length === 0 ? (
            <>
              <div className="text-4xl mb-3">🏢</div>
              <p className="font-semibold text-gray-600">No companies yet</p>
              <p className="text-sm mt-1">Click <strong>Add Company</strong> to get started.</p>
            </>
          ) : (
            <>
              <div className="text-4xl mb-3">🔍</div>
              <p>No companies match your search.</p>
            </>
          )}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Legal Name</th>
                <th>Common Name</th>
                <th>Aliases</th>
                <th>Currency</th>
                <th>Units</th>
                <th>GAAP</th>
                <th className="text-center">Segments</th>
                <th className="text-center">Debt</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className={!c.is_active ? "opacity-50" : ""}>
                  <td>
                    <Link
                      to={`/companies/${c.id}`}
                      className="font-semibold text-navy-900 hover:text-navy-600 hover:underline"
                    >
                      {c.legal_name}
                    </Link>
                  </td>
                  <td className="text-gray-700">{c.common_name}</td>
                  <td className="text-gray-400 text-xs">
                    {(c.aliases || []).join(", ") || "—"}
                  </td>
                  <td>{c.currency}</td>
                  <td className="capitalize">{c.units}</td>
                  <td>{c.gaap_basis}</td>
                  <td className="text-center">
                    <span className="badge bg-purple-100 text-purple-800">
                      {c.segments?.filter((s) => s.is_active).length || 0}
                    </span>
                  </td>
                  <td className="text-center">
                    <span className="badge bg-amber-100 text-amber-800">
                      {c.debt_instruments?.length || 0}
                    </span>
                  </td>
                  <td>
                    <span className={c.is_active ? "badge-active" : "badge-inactive"}>
                      {c.is_active ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Link to={`/companies/${c.id}`} className="btn-ghost text-xs py-1">
                        Open
                      </Link>
                      {c.is_active && (
                        <button
                          onClick={() => handleDelete(c.id, c.common_name)}
                          disabled={deleting === c.id}
                          className="btn-ghost text-xs py-1 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          {deleting === c.id ? "…" : "Archive"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AddCompanyModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
