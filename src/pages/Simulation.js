// src/pages/Simulation.js

import React, { useState } from "react";
import "../style/simulation.css";
import "../style/logs.css";

// Dynamically load ALL .zip files from ../../backups at build time
const backupContext = require.context("../../backups", false, /\.zip$/);

const BACKUPS = backupContext.keys().map((key, idx) => {
  const fileUrl = backupContext(key);
  const fileName = key.replace("./", "");

  return {
    id: idx + 1,
    name: fileName,
    file: fileUrl,
    size: "—",
    note: "Bundled backup archive",
  };
});

export default function Simulation() {
  const [showBackups, setShowBackups] = useState(false);
  const [lastSimulation, setLastSimulation] = useState(null);

  // UI notice (alert() əvəzinə)
  const [uiNotice, setUiNotice] = useState(null);
  // { type: "success" | "error" | "info", text: string }

  // handleEncryptClick funksiyasını ayrı-ayrı encrypt və decrypt funksiyalarına bölün
  const handleEncryptClick = async () => {
    console.log("Starting encryption...");
    setUiNotice({ type: "info", text: "Encryption starting..." });

    try {
      const response = await fetch("http://localhost:5000/api/simulation/encrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetIp: "192.168.30.186",
          password: "testpassword123",
          folder: "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation",
        }),
      });

      const result = await response.json();
      console.log("ENCRYPTION RESULT:", result);

      // UI-də göstərmək üçün məlumatları yenilə
      setLastSimulation({
        folder: result.targetFolder || "C:\\test_simulation\\",
        encryptedFiles: result.encryptedFiles || 0,
        restoredFiles: 0,
        timeline: result.timeline || [],
        success: result.success || false,
        victimIp: result.victimIp || "—",
        error: result.error || null,
      });

      if (result.success) {
        setUiNotice({
          type: "success",
          text: `Encryption completed: ${result.encryptedFiles} files encrypted.`,
        });
      } else {
        setUiNotice({
          type: "error",
          text: `Encryption failed: ${result.error || "Unknown error"}`,
        });
      }
    } catch (error) {
      console.error("Encryption error:", error);
      setUiNotice({
        type: "error",
        text: `Network error: ${error.message}`,
      });
    }
  };

  const handleDecryptClick = async () => {
    console.log("Starting decryption...");
    setUiNotice({ type: "info", text: "Decryption starting..." });

    try {
      const response = await fetch("http://localhost:5000/api/simulation/decrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetIp: "192.168.30.186",
          password: "testpassword123",
          folder: "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation",
        }),
      });

      const result = await response.json();
      console.log("DECRYPTION RESULT:", result);

      // UI-də göstərmək üçün məlumatları yenilə
      setLastSimulation({
        folder: result.targetFolder || "C:\\test_simulation\\",
        encryptedFiles: lastSimulation?.encryptedFiles || 0,
        restoredFiles: result.restoredFiles || 0,
        timeline: result.timeline || [],
        success: result.success || false,
        victimIp: result.victimIp || "—",
        error: result.error || null,
      });

      if (result.success) {
        setUiNotice({
          type: "success",
          text: `Decryption completed: ${result.restoredFiles} files restored.`,
        });
      } else {
        setUiNotice({
          type: "error",
          text: `Decryption failed: ${result.error || "Unknown error"}`,
        });
      }
    } catch (error) {
      console.error("Decryption error:", error);
      setUiNotice({
        type: "error",
        text: `Network error: ${error.message}`,
      });
    }
  };

  const handleDetectClick = () => {
    setUiNotice({ type: "info", text: "Detect Mass Changes: demo button (no call)." });
  };

  const handleAlertClick = () => {
    setUiNotice({ type: "info", text: "Trigger Alert to SIEM: demo button (no call)." });
  };

  const handleManualRestoreClick = () => {
    setShowBackups(true);
    setUiNotice({ type: "info", text: "Opened bundled backups list." });
  };

  return (
    <div className="simulation-page">
      <header className="simulation-header">
        <h1>Ransomware Simulation</h1>
        <p>
          Orchestrate a safe &quot;benign encryption&quot; scenario and walk through
          detection, alerting and manual restore flows from this panel.
        </p>
      </header>

      {/* Notice banner */}
      {uiNotice && (
        <div className={`sim-notice sim-notice-${uiNotice.type}`}>
          <span>{uiNotice.text}</span>
          <button className="sim-notice-close" onClick={() => setUiNotice(null)}>
            ✕
          </button>
        </div>
      )}

      <div className="simulation-layout">
        {/* LEFT SIDE */}
        <div className="simulation-left">
          {/* Controls card */}
          <div className="sim-card">
            <h2>Simulation Controls</h2>
            <p className="sim-card-subtitle">
              Click &quot;Encrypt Test Folder&quot; to trigger simulation on victim endpoint
              (192.168.30.186). Timeline is generated from backend steps.
            </p>

            <div className="sim-controls">
              <button className="sim-btn sim-btn-primary" onClick={handleEncryptClick}>
                🔒 Encrypt Test Folder
              </button>

              <button className="sim-btn sim-btn-secondary" onClick={handleDecryptClick}>
                🔓 Decrypt Test Folder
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
              Note: If victim is offline, backend should return an error + attempted-step timeline.
            </p>
          </div>

          {/* Last Simulation Summary */}
          <div className="sim-card">
            <h2>Last Simulation Summary</h2>

            <div className="sim-summary-grid">
              <div>
                <span className="sim-summary-label">Test Folder:</span>{" "}
                <span className="sim-summary-value">
                  {lastSimulation?.folder || "C:\\test_simulation\\"}
                </span>
              </div>

              <div>
                <span className="sim-summary-label">Encrypted Files:</span>{" "}
                <span className="sim-summary-value">
                  {lastSimulation ? `${lastSimulation.encryptedFiles} (benign)` : "—"}
                </span>
              </div>

              <div>
                <span className="sim-summary-label">Restore:</span>{" "}
                <span className={`sim-summary-value ${lastSimulation?.success ? "sim-summary-ok" : ""}`}>
                  {lastSimulation ? `Completed (${lastSimulation.restoredFiles} files)` : "—"}
                </span>
              </div>

              <div>
                <span className="sim-summary-label">Victim:</span>{" "}
                <span className="sim-summary-value">{lastSimulation?.victimIp || "—"}</span>
              </div>

              <div>
                <span className="sim-summary-label">Status:</span>{" "}
                <span className={`sim-summary-value ${lastSimulation?.success ? "sim-summary-ok" : ""}`}>
                  {lastSimulation ? (lastSimulation.success ? "SUCCESS" : "FAILED") : "—"}
                </span>
              </div>

              <div>
                <span className="sim-summary-label">Error:</span>{" "}
                <span className="sim-summary-value">
                  {lastSimulation?.success ? "—" : lastSimulation?.error || "—"}
                </span>
              </div>
            </div>
          </div>

          {/* BACKUP PANEL */}
          {showBackups && (
            <div className="backup-card">
              <div className="backup-card-header">
                <div>
                  <h3>Available Backup Files</h3>
                  <p>These backup archives are bundled with the frontend and can be downloaded.</p>
                </div>

                <button className="backup-close-btn" onClick={() => setShowBackups(false)}>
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
                            <a href={b.file} download className="backup-download-link">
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

        {/* RIGHT SIDE – Incident Timeline */}
        <div className="simulation-right">
          <div className="sim-card sim-timeline-card">
            <h2>Incident Timeline (Live)</h2>

            <ul className="sim-timeline">
              {lastSimulation?.timeline?.length ? (
                lastSimulation.timeline.map((item, index) => (
                  <li key={index}>
                    <span className="sim-timeline-time">{item.time}</span>
                    <div className="sim-timeline-body">
                      <div className="sim-timeline-title">{item.event}</div>
                    </div>
                  </li>
                ))
              ) : (
                <li>
                  <span className="sim-timeline-time">—</span>
                  <div className="sim-timeline-body">
                    <div className="sim-timeline-title">
                      No simulation run yet. Click &quot;Encrypt Test Folder&quot; to generate timeline.
                    </div>
                  </div>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
