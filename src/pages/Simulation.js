// src/pages/Simulation.js
import React, { useState } from "react";
import "../style/simulation.css";
import "../style/logs.css";

const backupContext = require.context("../../backups", false, /\.zip$/);
const BACKUPS = backupContext.keys().map((key, idx) => ({
  id: idx + 1,
  name: key.replace("./", ""),
  file: backupContext(key),
  size: "—",
  note: "Bundled backup archive",
}));

export default function Simulation() {
  const [showBackups, setShowBackups] = useState(false);
  const [lastSimulation, setLastSimulation] = useState(null);
  const [uiNotice, setUiNotice] = useState(null);
  
  // Sadəcə path state-i
  const [targetFolder, setTargetFolder] = useState(
    "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation"
  );

  const handleEncryptClick = async () => {
    if (!targetFolder.trim()) {
      setUiNotice({ type: "error", text: "Please enter a target folder path" });
      return;
    }

    console.log("Starting encryption...");
    setUiNotice({ type: "info", text: `Encrypting: ${targetFolder}` });

    try {
      const response = await fetch("http://localhost:5000/api/simulation/encrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder: targetFolder,
        }),
      });

      const result = await response.json();
      console.log("ENCRYPTION RESULT:", result);

      setLastSimulation({
        folder: result.targetFolder || targetFolder,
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
          text: `✅ Encrypted ${result.encryptedFiles} files in ${targetFolder}`,
        });
      } else {
        setUiNotice({
          type: "error",
          text: `❌ Failed: ${result.error || "Unknown error"}`,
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
    if (!targetFolder.trim()) {
      setUiNotice({ type: "error", text: "Please enter a target folder path" });
      return;
    }

    console.log("Starting decryption...");
    setUiNotice({ type: "info", text: `Decrypting: ${targetFolder}` });

    try {
      const response = await fetch("http://localhost:5000/api/simulation/decrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder: targetFolder,
        }),
      });

      const result = await response.json();
      console.log("DECRYPTION RESULT:", result);

      setLastSimulation({
        folder: result.targetFolder || targetFolder,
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
          text: `✅ Decrypted ${result.restoredFiles} files in ${targetFolder}`,
        });
      } else {
        setUiNotice({
          type: "error",
          text: `❌ Failed: ${result.error || "Unknown error"}`,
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
          Orchestrate a safe "benign encryption" scenario and walk through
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
            
            {/* SIMPLIFIED: Only folder path input */}
            <div className="sim-input-group">
              <div className="sim-input-single">
                <div className="sim-input-field">
                  <label>Target Folder Path (on Victim Machine):</label>
                  <input
                    type="text"
                    value={targetFolder}
                    onChange={(e) => setTargetFolder(e.target.value)}
                    placeholder="C:\path\to\folder or /home/user/folder"
                    className="sim-input sim-input-large"
                  />
                  <div className="sim-input-hint">
                    Enter full path to folder on victim machine (192.168.30.186)
                  </div>
                </div>
              </div>
              
              <div className="sim-folder-info">
                <div className="sim-folder-warning">
                  ⚠️ This will encrypt ALL files in the specified folder on the victim machine!
                </div>
              </div>
            </div>

            <div className="sim-controls">
              <button className="sim-btn sim-btn-danger" onClick={handleEncryptClick}>
                🔒 Encrypt Folder on Victim
              </button>

              <button className="sim-btn sim-btn-success" onClick={handleDecryptClick}>
                🔓 Decrypt Folder on Victim
              </button>

              <div className="sim-controls-secondary">
                <button className="sim-btn sim-btn-secondary" onClick={handleDetectClick}>
                  Detect Mass Changes
                </button>

                <button className="sim-btn sim-btn-secondary" onClick={handleAlertClick}>
                  Trigger Alert to SIEM
                </button>

                <button className="sim-btn sim-btn-secondary" onClick={handleManualRestoreClick}>
                  Manual Restore from Backup
                </button>
              </div>
            </div>

            <p className="sim-note">
              Note: Files will be encrypted on victim machine (192.168.30.186:5001)
            </p>
          </div>

          {/* Last Simulation Summary */}
          <div className="sim-card">
            <h2>Last Simulation Summary</h2>

            <div className="sim-summary-grid">
              <div className="sim-summary-item">
                <span className="sim-summary-label">Target Folder:</span>{" "}
                <span className="sim-summary-value sim-summary-folder">
                  {lastSimulation?.folder || targetFolder}
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">Encrypted Files:</span>{" "}
                <span className="sim-summary-value">
                  {lastSimulation ? `${lastSimulation.encryptedFiles} files` : "—"}
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">Restored Files:</span>{" "}
                <span className={`sim-summary-value ${lastSimulation?.success ? "sim-summary-ok" : ""}`}>
                  {lastSimulation ? `${lastSimulation.restoredFiles} files` : "—"}
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">Victim:</span>{" "}
                <span className="sim-summary-value">{lastSimulation?.victimIp || "192.168.30.186"}</span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">Status:</span>{" "}
                <span className={`sim-summary-value ${lastSimulation?.success ? "sim-summary-ok" : "sim-summary-error"}`}>
                  {lastSimulation ? (lastSimulation.success ? "✅ SUCCESS" : "❌ FAILED") : "—"}
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">Error:</span>{" "}
                <span className="sim-summary-value sim-summary-error">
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
                      No simulation run yet. Click "Encrypt Folder on Victim" to start.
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