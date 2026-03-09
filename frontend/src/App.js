import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Companies from "./pages/Companies";
import CompanyDetail from "./pages/CompanyDetail";
import ExportPage from "./pages/ExportPage";
import PlaceholderPage from "./pages/PlaceholderPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="companies" element={<Companies />} />
          <Route path="companies/:id" element={<CompanyDetail />} />
          <Route path="export" element={<ExportPage />} />
          <Route
            path="upload"
            element={<PlaceholderPage title="PDF Upload" subtitle="AI-assisted document ingestion — Phase 2" icon="📄" />}
          />
          <Route
            path="review"
            element={<PlaceholderPage title="Review Queue" subtitle="Data validation and approval workflow — Phase 2" icon="✅" />}
          />
          <Route
            path="notes"
            element={<PlaceholderPage title="Notes" subtitle="Cross-portfolio intelligence notes — Phase 2" icon="📝" />}
          />
          <Route
            path="admin"
            element={<PlaceholderPage title="Admin" subtitle="User management and system settings — Phase 2" icon="⚙️" />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
