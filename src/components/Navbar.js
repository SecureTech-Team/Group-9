import React from "react";
import "../style/navbar.css";

const Navbar = ({ onToggleSidebar, sidebarOpen }) => {
  return (
    <div className="navbar">
      <div className="navbar-left">
        {/* Sidebar bağlı olanda hamburger göstəririk */}
        {!sidebarOpen && (
          <button
            className="menu-toggle"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        )}

        <div className="navbar-title-block">
          <h1>Ransomware Simulation &amp; Response Orchestrator</h1>
          <p>
            Benign encryption · Mass change detection · Alerting · Backup
            restore
          </p>
        </div>
      </div>

      <div className="navbar-right">
        <div className="nav-status">
          <span className="status-dot online"></span>
          Orchestrator Ready
        </div>
      </div>
    </div>
  );
};

export default Navbar;
