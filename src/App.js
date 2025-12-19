// src/App.js
import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

// ✅ Public pages
import LandPage from "./pages/LandPage";
import Login from "./pages/Login";



// ✅ Protected pages (dashboard)
import Home from "./pages/Home";
import Logs from "./pages/Logs";
import Endpoints from "./pages/Endpoints";
import Simulation from "./pages/Simulation";
import PlaybookPage from "./pages/Pb";
import RansomIntelligence from "./pages/RansomIntelligence";
import Reports from "./pages/Reports";
import ReportDetail from "./pages/ReportDetail";

// Styles & Theme
import "./App.css";
import { ThemeProvider, useTheme } from "./theme/ThemeContext";

// Auth
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";

// SOC AI
import { AssistantProvider } from "./assistant/AssistantContext";

/* =========================
   APP SHELL (login-dən sonra)
========================= */
function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { theme } = useTheme();

  return (
    <div className={`app ${sidebarOpen ? "sidebar-open" : "sidebar-closed"} theme-${theme}`}>
      <Sidebar isOpen={sidebarOpen} />

      <div className="app-main">
        <Navbar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        <main className="app-content">
          <Routes>
            {/* ✅ MAIN (protected) — relative paths */}
            <Route index element={<Home />} />                 {/* /app */}
            <Route path="logs" element={<Logs />} />           {/* /app/logs */}
            <Route path="endpoints" element={<Endpoints />} /> {/* /app/endpoints */}
            <Route path="simulation" element={<Simulation />} /> {/* /app/simulation */}
            <Route path="playbooks" element={<PlaybookPage />} /> {/* /app/playbooks */}
            <Route path="ransom-intelligence" element={<RansomIntelligence />} /> {/* /app/ransom-intelligence */}

            {/* ✅ REPORTS */}
            <Route path="reports" element={<Reports />} />           {/* /app/reports */}
            <Route path="reports/:id" element={<ReportDetail />} />  {/* /app/reports/:id */}

            {/* ✅ FALLBACK (inside app) */}
            <Route path="*" element={<Navigate to="." replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

/* =========================
   ROOT APP
========================= */
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* ✅ PUBLIC */}
            <Route path="/" element={<LandPage />} />
            <Route path="/login" element={<Login />} />

            {/* ✅ ALIASES (köhnə route-lar -> yeni /app route-lar) */}
            <Route path="/home" element={<Navigate to="/app" replace />} />
            <Route path="/logs" element={<Navigate to="/app/logs" replace />} />
            <Route path="/endpoints" element={<Navigate to="/app/endpoints" replace />} />
            <Route path="/simulation" element={<Navigate to="/app/simulation" replace />} />
            <Route path="/playbooks" element={<Navigate to="/app/playbooks" replace />} />
            <Route path="/ransom-intelligence" element={<Navigate to="/app/ransom-intelligence" replace />} />
            <Route path="/reports" element={<Navigate to="/app/reports" replace />} />
            <Route path="/reports/:id" element={<Navigate to="/app/reports/:id" replace />} />

            {/* ✅ PROTECTED AREA */}
            <Route
              path="/app/*"
              element={
                <ProtectedRoute>
                  <AssistantProvider>
                    <AppShell />
                  </AssistantProvider>
                </ProtectedRoute>
              }
            />

            {/* ✅ GLOBAL FALLBACK */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
