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

  const handleEncryptClick = async () => {
    console.log("Starting simulation...");

    const folder = "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation";

    setUiNotice({ type: "info", text: "Simulation starting..." });

    try {
      const response = await fetch("http://localhost:5000/api/simulation/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "encrypt",
          targetIp: "192.168.30.186",
          password: "testpassword123",
          folder,
        }),
      });

      const result = await response.json();
      console.log("SIMULATION RESULT:", result);

      const success = !!result.success;
      const enc = result.encryption?.encryptedFiles || 0;
      const dec = result.decryption?.restoredFiles || 0;

      // ✅ Timeline yalnız backend-dən
      const backendTimeline = Array.isArray(result.timeline) ? result.timeline : [];

      // ✅ Fail olanda timeline boşdursa -> minimal error timeline
      const finalTimeline =
        !success && backendTimeline.length === 0
          ? [
              { time: "00:00", event: "Simulation started" },
              {
                time: "00:01",
                event: `❌ ${result.error || "Victim unreachable / simulation failed"}`,
              },
            ]
          : backendTimeline;

      setLastSimulation({
        folder: result.targetFolder || folder,
        encryptedFiles: enc,
        restoredFiles: dec,
        timeline: finalTimeline,
        success,
        victimIp: result.victimIp || result.victim || result.targetIp || "—",
        error: result.error || null,
      });

      if (success) {
        setUiNotice({
          type: "success",
          text: `Completed. Encrypted: ${enc}, Restored: ${dec}`,
        });
      } else {
        setUiNotice({
          type: "error",
          text: result.error
            ? `Simulation finished with issue: ${result.error}`
            : "Simulation finished with issue (victim offline/unreachable).",
        });
      }
    } catch (error) {
      console.error("Simulation error:", error);

      setLastSimulation({
        folder,
        encryptedFiles: 0,
        restoredFiles: 0,
        timeline: [
          { time: "00:00", event: "Simulation started" },
          { time: "00:01", event: "❌ Network error (frontend → backend)" },
          { time: "00:02", event: error.message || "Request failed" },
        ],
        success: false,
        victimIp: "—",
        error: error.message,
      });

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
