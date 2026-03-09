import React, { useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/",          label: "Dashboard",    icon: "▦",  exact: true },
  { to: "/companies", label: "Companies",    icon: "🏢" },
  { to: "/upload",    label: "PDF Upload",   icon: "📄", badge: "Soon" },
  { to: "/review",    label: "Review Queue", icon: "✅", badge: "Soon" },
  { to: "/notes",     label: "Notes",        icon: "📝", badge: "Soon" },
  { to: "/admin",     label: "Admin",        icon: "⚙️", badge: "Soon" },
  { to: "/export",    label: "Export",       icon: "⬇️" },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside
        className={`flex flex-col bg-navy-900 text-white transition-all duration-300 ${
          collapsed ? "w-16" : "w-60"
        } flex-shrink-0`}
      >
        {/* Logo / Title */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-navy-700">
          {/* Shield icon */}
          <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-white flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <path
                d="M12 2L4 6v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V6l-8-4z"
                fill="#0a1628"
              />
              <path d="M10 13.17l-2.59-2.58L6 12l4 4 8-8-1.42-1.41L10 13.17z"
                fill="white" />
            </svg>
          </div>
          {!collapsed && (
            <div>
              <div className="text-sm font-bold leading-tight tracking-wide">
                PROJECT ARGUS
              </div>
              <div className="text-xs text-navy-300 tracking-wide">
                Portfolio Monitor
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`ml-auto text-navy-400 hover:text-white transition-colors ${
              collapsed ? "mx-auto" : ""
            }`}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}>
              {collapsed ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              )}
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.exact
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to) && item.to !== "/";
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-all duration-150 group
                  ${isActive
                    ? "bg-navy-700 text-white"
                    : "text-navy-300 hover:bg-navy-800 hover:text-white"
                  }`}
                title={collapsed ? item.label : undefined}
              >
                <span className="text-base flex-shrink-0">{item.icon}</span>
                {!collapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="text-xs bg-navy-600 text-navy-200 px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-navy-700">
          {!collapsed ? (
            <div className="text-xs text-navy-400">
              <div className="font-semibold text-navy-300">Phase 1 — v1.0</div>
              <div>Credit Fund Analytics</div>
            </div>
          ) : (
            <div className="text-xs text-navy-400 text-center">v1</div>
          )}
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
