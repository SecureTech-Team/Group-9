// src/pages/Simulation.js

import React, { useState } from "react";
import "../style/simulation.css";
import "../style/logs.css";

// Dynamically load ALL .zip files from ../backups at build time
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

const handleEncryptClick = async () => {
  console.log("Starting ransomware simulation...");
  
  try {
    const response = await fetch("http://localhost:5000/api/simulation/trigger", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action: "encrypt",
        targetIp: "192.168.30.186",
        password: "testpassword123",
        folder: "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation" // ✅ DÜZ PATH
      })
    });

    const result = await response.json();
    
    if (result.success) {
      alert(`✅ Simulation completed successfully!\n\n` +
            `Target: ${result.targetFolder}\n` +
            `Encrypted: ${result.encryption?.encryptedFiles || 0} files\n` +
            `Restored: ${result.decryption?.restoredFiles || 0} files`);
      
      // State-i yenilə
      setLastSimulation({
        folder: result.targetFolder,
        encryptedFiles: result.encryption?.encryptedFiles || 0,
        restoredFiles: result.decryption?.restoredFiles || 0,
        timeline: result.timeline || []
      });
      
    } else {
      alert(`❌ Simulation failed: ${result.error}`);
    }
    
  } catch (error) {
    console.error("Simulation error:", error);
    alert(`❌ Network error: ${error.message}`);
  }
};
  const handleDetectClick = () => {
    console.log("Detect Mass Changes clicked");
    alert("Detect Mass Changes functionality would analyze file change patterns");
  };

  const handleAlertClick = () => {
    console.log("Trigger Alert to SIEM clicked");
    alert("Alert would be sent to SIEM (Splunk) for suspicious activity");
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
              Click "Encrypt Test Folder" to trigger ransomware simulation on victim endpoint (192.168.30.186).
              The system will encrypt test files and then automatically decrypt them.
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
              Note: "Encrypt Test Folder" will trigger real ransomware simulation on victim machine.
            </p>
          </div>

          {/* Last Simulation Summary */}
          <div className="sim-card">
            <h2>Last Simulation Summary</h2>
            <div className="sim-summary-grid">
              <div>
                <span className="sim-summary-label">Test Folder:</span>{" "}
                <span className="sim-summary-value">
                  C:\test_simulation\
                </span>
              </div>
              <div>
                <span className="sim-summary-label">Encrypted Files:</span>{" "}
                <span className="sim-summary-value">
                  {lastSimulation ? `${lastSimulation.encryptedFiles} (benign)` : "154 (benign)"}
                </span>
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
                  {lastSimulation ? `Completed (${lastSimulation.restoredFiles} files)` : "Completed from bundled backup"}
                </span>
              </div>
              <div>
                <span className="sim-summary-label">Total Time:</span>{" "}
                <span className="sim-summary-value">25 seconds</span>
              </div>
            </div>
          </div>

          {/* BACKUP PANEL */}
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

        {/* RIGHT SIDE – Incident Timeline */}
        <div className="simulation-right">
          <div className="sim-card sim-timeline-card">
            <h2>Incident Timeline (Live)</h2>
            <ul className="sim-timeline">
              {lastSimulation && lastSimulation.timeline.length > 0 ? (
                lastSimulation.timeline.map((item, index) => (
                  <li key={index}>
                    <span className="sim-timeline-time">{item.time}</span>
                    <div className="sim-timeline-body">
                      <div className="sim-timeline-title">{item.event}</div>
                      <div className="sim-timeline-text">
                        {item.event.includes("Encrypted") 
                          ? `Simulated ransomware encrypted ${item.event.match(/\d+/)?.[0] || 0} test files`
                          : item.event.includes("Restored")
                          ? `Files were successfully restored from simulation`
                          : "Part of ransomware simulation drill"}
                      </div>
                    </div>
                  </li>
                ))
              ) : (
                // Default demo timeline
                <>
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
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}