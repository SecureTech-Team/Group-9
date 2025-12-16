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

import Home from "./pages/Home";
import Logs from "./pages/Logs";
import Endpoints from "./pages/Endpoints";
import Simulation from "./pages/Simulation";
import PlaybookPage from "./pages/Pb";
import Login from "./pages/Login";

import "./App.css";
import { ThemeProvider, useTheme } from "./theme/ThemeContext";
import RansomIntelligence from "./pages/RansomIntelligence";

import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";

// ✅ SOC AI Provider (bu login page-də olmasın deyə aşağıda ProtectedRoute-un içinə salacağıq)
import { AssistantProvider } from "./assistant/AssistantContext";

// =====================
// Shell – yalnız login-dən sonra görünəcək
// =====================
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
            <Route path="/" element={<Home />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/endpoints" element={<Endpoints />} />
            <Route path="/simulation" element={<Simulation />} />
            <Route path="/playbooks" element={<PlaybookPage />} />
            <Route path="/ransom-intelligence" element={<RansomIntelligence />} />

          </Routes>
        </main>
      </div>
    </div>
  );
}

// =====================
// App – /login ayrıca route olacaq
// AssistantProvider yalnız login-dən sonra (ProtectedRoute içində)
// =====================
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* ✅ Login page – burada SOC AI OLMAYACAQ */}
            <Route path="/login" element={<Login />} />

            {/* ✅ Qalan bütün routelar – login tələb edir + SOC AI burada olacaq */}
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

            {/* fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
