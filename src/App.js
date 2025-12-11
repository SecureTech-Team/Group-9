// src/App.js
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Logs from "./pages/Logs";
import Endpoints from "./pages/Endpoints";
import Simulation from "./pages/Simulation";

import "./App.css";
import { ThemeProvider, useTheme } from "./theme/ThemeContext";
import { AssistantProvider } from "./assistant/AssistantContext";

// Daxili shell – burada theme və sidebar işləyir
function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { theme } = useTheme(); // "dark" | "light"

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
          </Routes>
        </main>
      </div>
    </div>
  );
}

// Əsas export – həm Theme, həm Assistant provider-lə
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
