/**
 * Project Argus — Placeholder Page
 *
 * Reusable "coming soon" page for features planned in later phases.
 * Used by App.js for: PDF Upload, Review Queue, Notes, Admin.
 *
 * Props:
 *   title    {string}  — Page heading
 *   subtitle {string}  — Descriptive line shown under heading
 *   icon     {string}  — Emoji icon displayed in the hero area
 */

import React from "react";
import { Link } from "react-router-dom";

const PHASE_FEATURES = [
  {
    phase: "Phase 2",
    colour: "bg-blue-50 border-blue-200",
    titleColour: "text-blue-900",
    badgeColour: "bg-blue-100 text-blue-700",
    items: [
      { icon: "📄", label: "PDF Upload", desc: "Drag-and-drop document ingestion with AI field extraction" },
      { icon: "✅", label: "Review Queue", desc: "Approve, reject or flag AI-extracted data before committing" },
      { icon: "📝", label: "Cross-Portfolio Notes", desc: "Fund-wide intelligence digest aggregated across all companies" },
      { icon: "⚙️", label: "Admin Panel", desc: "User management, roles and audit log viewer" },
    ],
  },
  {
    phase: "Phase 3",
    colour: "bg-purple-50 border-purple-200",
    titleColour: "text-purple-900",
    badgeColour: "bg-purple-100 text-purple-700",
    items: [
      { icon: "📊", label: "Financial Charts", desc: "Revenue, EBITDA and leverage trend visualisations" },
      { icon: "🔔", label: "Covenant Alerts", desc: "Automated triggers when covenants approach limits" },
      { icon: "🤖", label: "AI Summaries", desc: "GPT-powered narrative summaries per company" },
      { icon: "📬", label: "Email Digests", desc: "Weekly portfolio update emails to the team" },
    ],
  },
];

export default function PlaceholderPage({ title, subtitle, icon }) {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div className="card p-12 mb-8 text-center bg-gradient-to-b from-gray-50 to-white">
        <div className="text-6xl mb-5">{icon}</div>
        <h1 className="text-2xl font-bold text-navy-900 mb-2">{title}</h1>
        <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">{subtitle}</p>

        <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-5 py-2.5">
          <span className="text-amber-500 text-lg">🚧</span>
          <span className="text-sm font-semibold text-amber-700">
            This feature is planned for a future phase
          </span>
        </div>
      </div>

      {/* ── Quick nav back ───────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <Link to="/"          className="btn-secondary text-xs py-1.5 px-4">← Dashboard</Link>
        <Link to="/companies" className="btn-secondary text-xs py-1.5 px-4">🏢 Companies</Link>
        <Link to="/export"    className="btn-secondary text-xs py-1.5 px-4">📥 Export</Link>
      </div>

      {/* ── Roadmap ───────────────────────────────────────────────────────── */}
      <div className="space-y-6">
        <h2 className="text-xs font-bold text-navy-900 uppercase tracking-widest">
          Product Roadmap
        </h2>

        {PHASE_FEATURES.map((phase) => (
          <div
            key={phase.phase}
            className={`card p-6 border ${phase.colour}`}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className={`badge font-bold ${phase.badgeColour}`}>{phase.phase}</span>
              <h3 className={`text-sm font-bold ${phase.titleColour}`}>
                Planned Features
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {phase.items.map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <span className="text-xl flex-shrink-0">{item.icon}</span>
                  <div>
                    <div className={`text-sm font-semibold ${phase.titleColour}`}>{item.label}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── Phase 1 complete callout ─────────────────────────────────────── */}
      <div className="mt-6 card p-5 bg-emerald-50 border-emerald-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl">✅</span>
          <div>
            <div className="text-sm font-bold text-emerald-900">Phase 1 — Complete</div>
            <div className="text-xs text-emerald-700 mt-1 space-y-0.5">
              <p>✓ Company management (create, edit, archive, search)</p>
              <p>✓ Business segments &amp; debt instrument tracking</p>
              <p>✓ Intelligence notes with tagging and action items</p>
              <p>✓ Professional Excel workbook export</p>
              <p>✓ RESTful API with full audit logging</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
