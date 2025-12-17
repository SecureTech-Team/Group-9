// src/components/Sidebar.js
import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../style/sidebar.css";

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <aside className={`sidebar ${isOpen ? "" : "sidebar-hidden"}`}>
      <div className="sidebar-title">Ransomware SOC</div>

      <nav className="sidebar-links">
        <Link to="/app" className={isActive("/") ? "sidebar-link active" : "sidebar-link"}>
          Overview
        </Link>

        <Link
          to="/endpoints"
          className={isActive("/endpoints") ? "sidebar-link active" : "sidebar-link"}
        >
          Endpoints
        </Link>

        <Link
          to="/logs"
          className={isActive("/logs") ? "sidebar-link active" : "sidebar-link"}
        >
          Logs
        </Link>

        <Link
          to="/simulation"
          className={isActive("/simulation") ? "sidebar-link active" : "sidebar-link"}
        >
          Simulation &amp; Restore
        </Link>

        <Link
          to="/playbooks"
          className={isActive("/playbooks") ? "sidebar-link active" : "sidebar-link"}
        >
          Playbooks
        </Link>
        <Link
          to="/reports"
          className={isActive("/reports") ? "sidebar-link active" : "sidebar-link"}
        >
          Reports
        </Link>

        {/* ✅ NEW — RANSOM INTELLIGENCE */}
        <Link
          to="/ransom-intelligence"
          className={
            isActive("/ransom-intelligence")
              ? "sidebar-link active sidebar-link-danger"
              : "sidebar-link sidebar-link-danger"
          }
        >
          Ransom Intelligence
        </Link>
      </nav>

      <div className="sidebar-footer">
        Ransomware Simulation &amp; Response Orchestrator
      </div>
    </aside>
  );
};

export default Sidebar;
