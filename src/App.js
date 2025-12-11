// src/App.js
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Logs from "./pages/Logs";
import Endpoints from "./pages/Endpoints";
import Simulation from "./pages/Simulation";

/* ✅ Gunel-in Playbook səhifəsi */
import PlaybookPage from "./pages/Pb";

import "./App.css";
import { ThemeProvider, useTheme } from "./theme/ThemeContext";
import { AssistantProvider } from "./assistant/AssistantContext";

// =====================
// Daxili shell – burada theme + sidebar + navbar + routelar
// =====================
function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { theme } = useTheme(); // "dark" | "light"

  return (
    <div
      className={`app ${
        sidebarOpen ? "sidebar-open" : "sidebar-closed"
      } theme-${theme}`}
    >
      {/* Sol sidebar */}
      <Sidebar isOpen={sidebarOpen} />

      {/* Sağ tərəf */}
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

            {/* ✅ Playbooks route (Gunel versiyası) */}
            <Route path="/playbooks" element={<PlaybookPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

// =====================
// Əsas export – Theme + Assistant + Router burdadır
// =====================
export default function App() {
  return (
    <ThemeProvider>
      <AssistantProvider>
        <Router>
          <AppShell />
        </Router>
      </AssistantProvider>
    </ThemeProvider>
  );
}
