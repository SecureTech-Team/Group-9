// src/App.js
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Logs from "./pages/Logs";
import Endpoints from "./pages/Endpoints";
import Simulation from "./pages/Simulation";

/* ✅ PLAYBOOK PAGE IMPORT */
import PlaybookPage from "./pages/Pb";

import "./App.css";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Router>
      <div className={`app ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        {/* LEFT SIDEBAR */}
        <Sidebar isOpen={sidebarOpen} />

        {/* RIGHT CONTENT */}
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

              {/* ✅ NEW PLAYBOOKS ROUTE */}
              <Route path="/playbooks" element={<PlaybookPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
