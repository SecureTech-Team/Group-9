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

// Pages
import Home from "./pages/Home";
import Logs from "./pages/Logs";
import Endpoints from "./pages/Endpoints";
import Simulation from "./pages/Simulation";
import PlaybookPage from "./pages/Pb";
import RansomIntelligence from "./pages/RansomIntelligence";
import Reports from "./pages/Reports";
import ReportDetail from "./pages/ReportDetail";
import Login from "./pages/Login";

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
    <div
      className={`app ${
        sidebarOpen ? "sidebar-open" : "sidebar-closed"
      } theme-${theme}`}
    >
      <Sidebar isOpen={sidebarOpen} />

      <div className="app-main">
        <Navbar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        <main className="app-content">
          <Routes>
            {/* MAIN */}
            <Route path="/" element={<Home />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/endpoints" element={<Endpoints />} />
            <Route path="/simulation" element={<Simulation />} />
            <Route path="/playbooks" element={<PlaybookPage />} />
            <Route
              path="/ransom-intelligence"
              element={<RansomIntelligence />}
            />

            {/* REPORTS */}
            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/:id" element={<ReportDetail />} />

            {/* FALLBACK */}
            <Route path="*" element={<Navigate to="/" replace />} />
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
            {/* LOGIN (public) */}
            <Route path="/login" element={<Login />} />

            {/* PROTECTED AREA */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AssistantProvider>
                    <AppShell />
                  </AssistantProvider>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
