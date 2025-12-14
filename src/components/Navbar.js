import React from "react";
import "../style/navbar.css";
import { useTheme } from "../theme/ThemeContext";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

const Navbar = ({ onToggleSidebar, sidebarOpen }) => {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const isDark = theme === "dark";

  const handleLogout = () => {
    logout();                 // localStorage temizlenir
    navigate("/login", { replace: true });
  };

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
          <p>
            Benign encryption · Mass change detection · Alerting · Backup restore
          </p>
        </div>
      </div>

      <div className="navbar-right">
        {/* ===== Theme Toggle ===== */}
        <button
          type="button"
          className={`theme-switch ${isDark ? "is-dark" : "is-light"}`}
          onClick={toggleTheme}
          aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
        >
          <span className="theme-track">
            <span className="theme-icons">
              <span className="theme-cloud">
                <span className="c1" />
                <span className="c2" />
                <span className="c3" />
              </span>

              <span className="theme-stars">
                <i className="s s1" />
                <i className="s s2" />
                <i className="s s3" />
                <i className="s s4" />
              </span>
            </span>

            <span className="theme-knob">
              <span className="theme-moon" />
              <span className="theme-sun" />
            </span>
          </span>
        </button>

        {/* ===== Status ===== */}
        <div className="nav-status">
          <span className="status-dot online"></span>
          Orchestrator Ready
        </div>

        {/* ===== Logout ===== */}
        <button className="nav-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Navbar;
