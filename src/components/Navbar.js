// src/components/Navbar.js
import React from "react";
import "../style/navbar.css";
import { useTheme } from "../theme/ThemeContext"; // ⭐ Theme import

const Navbar = ({ onToggleSidebar, sidebarOpen }) => {
  const { theme, toggleTheme } = useTheme(); // ⭐ dark/light + toggle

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
            Benign encryption · Mass change detection · Alerting · Backup restore
          </p>
        </div>
      </div>

      <div className="navbar-right">

        {/* ⭐ THEME TOGGLE BUTTON */}
        <button
          className="theme-toggle-btn"
          onClick={toggleTheme}
        >
          {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
        </button>

        {/* Status */}
        <div className="nav-status">
          <span className="status-dot online"></span>
          Orchestrator Ready
        </div>
      </div>
    </div>
  );
};

export default Navbar;
