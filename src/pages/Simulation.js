// src/pages/Simulation.js

import React, { useState } from "react";
import "../style/simulation.css";
import "../style/logs.css"; // reuse gradients/cards etc

// Dynamically load ALL .zip files from ../backups at build time
// (this works in Create React App / Webpack)
const backupContext = require.context("../../backups", false, /\.zip$/);

const BACKUPS = backupContext.keys().map((key, idx) => {
  // key looks like "./workstation-2025-11-29.zip"
  const fileUrl = backupContext(key); // final URL in the bundle
  const fileName = key.replace("./", "");

  return {
    id: idx + 1,
    name: fileName,
    file: fileUrl,
    // size is unknown in frontend-only mode; show "—" or a placeholder
    size: "—",
    note: "Bundled backup archive",
  };
});

export default function Simulation() {
  const [showBackups, setShowBackups] = useState(false);

  // demo handlers for the other buttons
  const handleEncryptClick = () => {
    console.log("Encrypt Test Folder clicked");
  };

  const handleDetectClick = () => {
    console.log("Detect Mass Changes clicked");
  };

  const handleAlertClick = () => {
    console.log("Trigger Alert to SIEM clicked");
  };

  const handleManualRestoreClick = () => {
    setShowBackups(true);
  };

  return (
    <div className="simulation-page">
      <header className="simulation-header">
        <h1>Ransomware Simulation</h1>
        <p>
          Orchestrate a safe &quot;benign encryption&quot; scenario and walk
          through detection, alerting and manual restore flows from this panel.
        </p>
      </header>

      <div className="simulation-layout">
        {/* LEFT SIDE */}
        <div className="simulation-left">
          {/* Controls card */}
          <div className="sim-card">
            <h2>Simulation Controls</h2>
            <p className="sim-card-subtitle">
              For the hackathon this panel is UI-only. The buttons below mirror
              how an agent would encrypt a test folder, log mass changes and
              send alerts to a SIEM.
            </p>

            <div className="sim-controls">
              <button
                className="sim-btn sim-btn-primary"
                onClick={handleEncryptClick}
              >
                Encrypt Test Folder
              </button>

              <button className="sim-btn" onClick={handleDetectClick}>
                Detect Mass Changes
              </button>

              <button className="sim-btn" onClick={handleAlertClick}>
                Trigger Alert to SIEM
              </button>

              <button className="sim-btn" onClick={handleManualRestoreClick}>
                Manual Restore from Backup
              </button>
            </div>

            <p className="sim-note">
              Note: These controls are currently demo-only and do not touch
              real endpoints.
            </p>
          </div>

          {/* Last Simulation Summary (keep your existing layout, simple example) */}
          <div className="sim-card">
            <h2>Last Simulation Summary</h2>
            <div className="sim-summary-grid">
              <div>
                <span className="sim-summary-label">Test Folder:</span>{" "}
                <span className="sim-summary-value">
                  C:\lab\ransomware_test\
                </span>
              </div>
              <div>
                <span className="sim-summary-label">Encrypted Files:</span>{" "}
                <span className="sim-summary-value">154 (benign)</span>
              </div>
              <div>
                <span className="sim-summary-label">Detected:</span>{" "}
                <span className="sim-summary-value">MASS_FILE_CHANGE</span>
              </div>
              <div>
                <span className="sim-summary-label">Alert Sent To:</span>{" "}
                <span className="sim-summary-value">Hackathon-SIEM Demo</span>
              </div>
              <div>
                <span className="sim-summary-label">Restore:</span>{" "}
                <span className="sim-summary-value sim-summary-ok">
                  Completed from bundled backup
                </span>
              </div>
              <div>
                <span className="sim-summary-label">Total Time:</span>{" "}
                <span className="sim-summary-value">37 seconds</span>
              </div>
            </div>
          </div>

          {/* BACKUP PANEL – uses real files from ../backups */}
          {showBackups && (
            <div className="backup-card">
              <div className="backup-card-header">
                <div>
                  <h3>Available Backup Files</h3>
                  <p>
                    These backup archives are bundled with the frontend and can
                    be downloaded directly for manual restore.
                  </p>
                </div>
                <button
                  className="backup-close-btn"
                  onClick={() => setShowBackups(false)}
                >
                  Close
                </button>
              </div>

              {BACKUPS.length === 0 && (
                <div className="backup-status">
                  No <code>.zip</code> files found in <code>src/backups</code>.
                </div>
              )}

              {BACKUPS.length > 0 && (
                <div className="backup-table-wrapper">
                  <table className="backup-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>File</th>
                        <th>Size</th>
                        <th>Notes</th>
                        <th>Download</th>
                      </tr>
                    </thead>
                    <tbody>
                      {BACKUPS.map((b, idx) => (
                        <tr key={b.id}>
                          <td>{idx + 1}</td>
                          <td>{b.name}</td>
                          <td>{b.size}</td>
                          <td>{b.note}</td>
                          <td>
                            <a
                              href={b.file}
                              download
                              className="backup-download-link"
                            >
                              Download ZIP
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT SIDE – Incident Timeline demo */}
        <div className="simulation-right">
          <div className="sim-card sim-timeline-card">
            <h2>Incident Timeline (Demo)</h2>
            <ul className="sim-timeline">
              <li>
                <span className="sim-timeline-time">00:00</span>
                <div className="sim-timeline-body">
                  <div className="sim-timeline-title">Simulation started</div>
                  <div className="sim-timeline-text">
                    Operator launches the benign encryption scenario.
                  </div>
                </div>
              </li>
              <li>
                <span className="sim-timeline-time">00:08</span>
                <div className="sim-timeline-body">
                  <div className="sim-timeline-title">
                    Mass file changes detected
                  </div>
                  <div className="sim-timeline-text">
                    Agent observes a spike in file modifications and writes
                    events to Splunk.
                  </div>
                </div>
              </li>
              <li>
                <span className="sim-timeline-time">00:11</span>
                <div className="sim-timeline-body">
                  <div className="sim-timeline-title">Alert sent to SIEM</div>
                  <div className="sim-timeline-text">
                    The SIEM triggers a &quot;Suspicious Encryption Activity&quot;
                    rule.
                  </div>
                </div>
              </li>
              <li>
                <span className="sim-timeline-time">00:18</span>
                <div className="sim-timeline-body">
                  <div className="sim-timeline-title">Endpoint isolated</div>
                  <div className="sim-timeline-text">
                    The orchestrator isolates the lab endpoint from the network.
                  </div>
                </div>
              </li>
              <li>
                <span className="sim-timeline-time">00:30</span>
                <div className="sim-timeline-body">
                  <div className="sim-timeline-title">Restore from backup</div>
                  <div className="sim-timeline-text">
                    Files are restored from the last verified snapshot.
                  </div>
                </div>
              </li>
              <li>
                <span className="sim-timeline-time">00:37</span>
                <div className="sim-timeline-body">
                  <div className="sim-timeline-title">Incident closed</div>
                  <div className="sim-timeline-text">
                    SOC validates the restored data and closes the ticket.
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
