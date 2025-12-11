import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Logs from "./pages/Logs";
import Endpoints from "./pages/Endpoints";
import Simulation from "./pages/Simulation";

import "./App.css";

// ⭐ AI Provider əlavə etdik
import { AssistantProvider } from "./assistant/AssistantContext";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    // ⭐ BÜTÜN APP-I AI PROVIDER İLƏ SARIRIQ
    <AssistantProvider>
      <Router>
        <div
          className={`app ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
        >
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
              </Routes>
            </main>
          </div>
        </div>
      </Router>
    </AssistantProvider>
  );
}

export default App;
