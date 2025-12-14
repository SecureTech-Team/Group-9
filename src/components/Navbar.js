import React from "react";
import "../style/navbar.css";
import { useTheme } from "../theme/ThemeContext";

const Navbar = ({ onToggleSidebar, sidebarOpen }) => {
  const { theme, toggleTheme } = useTheme();

  const isDark = theme === "dark";

  return (
    <div className="navbar">
      <div className="navbar-left">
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
          <p>Benign encryption · Mass change detection · Alerting · Backup restore</p>
        </div>
      </div>

      <div className="navbar-right">
        {/* ✅ NEW THEME TOGGLE (animated switch) */}
        <button
          type="button"
          className={`theme-switch ${isDark ? "is-dark" : "is-light"}`}
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
          title={`Switch to ${isDark ? "light" : "dark"} theme`}
        >
          <span className="theme-track">
            <span className="theme-icons">
              {/* Sun/Cloud side */}
              <span className="theme-cloud" aria-hidden="true">
                <span className="c1" />
                <span className="c2" />
                <span className="c3" />
              </span>

              {/* Stars side */}
              <span className="theme-stars" aria-hidden="true">
                <i className="s s1" />
                <i className="s s2" />
                <i className="s s3" />
                <i className="s s4" />
              </span>
            </span>

            {/* knob */}
            <span className="theme-knob" aria-hidden="true">
              <span className="theme-moon" />
              <span className="theme-sun" />
            </span>
          </span>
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
