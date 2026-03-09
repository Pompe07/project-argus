import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCompanies, getHealth } from "../api";
import LoadingSpinner from "../components/LoadingSpinner";

export default function Dashboard() {
  const [companies, setCompanies] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCompanies(), getHealth()])
      .then(([c, h]) => {
        setCompanies(c);
        setHealth(h);
      })
      .catch(() => setError("Cannot reach API. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading dashboard…" />;

  // Derived stats
  const totalCompanies = companies.length;
  const totalSegments = companies.reduce((sum, c) => sum + (c.segments?.length || 0), 0);
  const totalDebt = companies.reduce((sum, c) => sum + (c.debt_instruments?.length || 0), 0);
  const totalNotes = companies.reduce((sum, c) => sum + (c.notes?.length || 0), 0);

  const recentCompanies = [...companies]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* ── Page header ────────────────────────────────────────────────── */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Portfolio overview — Project Argus Phase 1
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          ⚠️ {error}
        </div>
      )}

      {/* ── Stats row ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          value={totalCompanies}
          label="Active Companies"
          icon="🏢"
          color="bg-blue-50"
          textColor="text-blue-800"
        />
        <StatCard
          value={totalSegments}
          label="Business Segments"
          icon="🔀"
          color="bg-purple-50"
          textColor="text-purple-800"
        />
        <StatCard
          value={totalDebt}
          label="Debt Instruments"
          icon="📊"
          color="bg-amber-50"
          textColor="text-amber-800"
        />
        <StatCard
          value={totalNotes}
          label="Intelligence Notes"
          icon="📝"
          color="bg-emerald-50"
          textColor="text-emerald-800"
        />
      </div>

      {/* ── API Status ────────────────────────────────────────────────── */}
      <div className="mb-8 flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3 w-fit">
        <div
          className={`w-2.5 h-2.5 rounded-full ${
            health?.status === "ok" ? "bg-emerald-500" : "bg-red-500"
          }`}
        />
        <span className="text-sm font-medium text-gray-700">
          API Status:{" "}
          <span className={health?.status === "ok" ? "text-emerald-700" : "text-red-700"}>
            {health?.status === "ok" ? "Online" : "Offline"}
          </span>
        </span>
        {health?.version && (
          <span className="text-xs text-gray-400 border-l border-gray-200 pl-3">
            v{health.version}
          </span>
        )}
      </div>

      {/* ── Recent Companies ──────────────────────────────────────────── */}
      <div className="card overflow-hidden mb-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
            Recent Companies
          </h2>
          <Link to="/companies" className="text-xs text-navy-600 hover:text-navy-900 font-semibold">
            View all →
          </Link>
        </div>
        {recentCompanies.length === 0 ? (
          <div className="px-6 py-10 text-center text-gray-400 text-sm">
            No companies yet.{" "}
            <Link to="/companies" className="text-navy-600 font-semibold hover:underline">
              Add one →
            </Link>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Common Name</th>
                <th>Currency</th>
                <th>Segments</th>
                <th>Debt</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recentCompanies.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium text-navy-900">{c.legal_name}</td>
                  <td>{c.common_name}</td>
                  <td>{c.currency}</td>
                  <td>{c.segments?.length || 0}</td>
                  <td>{c.debt_instruments?.length || 0}</td>
                  <td>
                    <span className={c.is_active ? "badge-active" : "badge-inactive"}>
                      {c.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <Link to={`/companies/${c.id}`}
                      className="text-xs text-navy-600 hover:text-navy-900 font-semibold">
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Quick actions ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <QuickActionCard
          to="/companies"
          icon="➕"
          title="Add Company"
          desc="Register a new portfolio company"
          cta="Go to Companies"
        />
        <QuickActionCard
          to="/export"
          icon="📥"
          title="Export Excel"
          desc="Download full portfolio workbook"
          cta="Go to Export"
        />
        <QuickActionCard
          to="/upload"
          icon="📄"
          title="Upload PDF"
          desc="AI-assisted document ingestion — Phase 2"
          cta="Coming Soon"
          disabled
        />
      </div>
    </div>
  );
}

function StatCard({ value, label, icon, color, textColor }) {
  return (
    <div className={`card p-5 ${color}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className={`text-3xl font-bold ${textColor}`}>{value}</div>
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-1">{label}</div>
    </div>
  );
}

function QuickActionCard({ to, icon, title, desc, cta, disabled }) {
  const inner = (
    <div className={`card p-5 hover:shadow-md transition-shadow ${disabled ? "opacity-50 cursor-not-allowed" : "hover:border-navy-300"}`}>
      <div className="text-2xl mb-2">{icon}</div>
      <div className="font-bold text-navy-900 text-sm">{title}</div>
      <div className="text-xs text-gray-500 mt-1 mb-3">{desc}</div>
      <div className="text-xs font-semibold text-navy-600">{cta} {!disabled && "→"}</div>
    </div>
  );
  if (disabled) return inner;
  return <Link to={to}>{inner}</Link>;
}
