// src/pages/Simulation.js
import React, { useState, useEffect } from "react";
import "../style/simulation.css";
import "../style/logs.css";

// Victim agent
const VICTIM_BASE = "http://192.168.40.226:5001";

export default function Simulation() {
  const [showLocalBackups, setShowLocalBackups] = useState(false);
  const [showVictimBackups, setShowVictimBackups] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [showMemoryDumps, setShowMemoryDumps] = useState(false);

  const [uiNotice, setUiNotice] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAction, setIsLoadingAction] = useState("");

  // Data states
  const [victimBackups, setVictimBackups] = useState([]);
  const [victimLogs, setVictimLogs] = useState([]);
  const [memoryDumps, setMemoryDumps] = useState([]);
  const [victimStatus, setVictimStatus] = useState(null);

  // Settings
  const [targetFolder, setTargetFolder] = useState(
    "C:\\Users\\sanan\\Desktop\\Ransomware_Kill_Dumps"
  );
  const [autoBackup, setAutoBackup] = useState(true);
  const [captureMemory, setCaptureMemory] = useState(true);

  // Last summary
  const [lastSimulation, setLastSimulation] = useState(null);
  const [timelineEvents, setTimelineEvents] = useState([]);

  // =========================
  // Fetch victim data
  // =========================
  const fetchVictimStatus = async () => {
    try {
      const res = await fetch(`${VICTIM_BASE}/api/status`);
      const data = await res.json();
      setVictimStatus(data);
      
      // Add timeline event
      addTimelineEvent("✅ Victim agent connected", "success");
    } catch (e) {
      console.error("fetchVictimStatus error:", e);
      addTimelineEvent("❌ Victim agent connection failed", "error");
    }
  };

  const fetchVictimBackups = async () => {
    try {
      const res = await fetch(`${VICTIM_BASE}/api/backups`);
      const data = await res.json();
      if (data.success) {
        setVictimBackups(data.backups || []);
        addTimelineEvent(`📊 Loaded ${data.backups?.length || 0} backups`, "info");
      }
    } catch (e) {
      console.error("fetchVictimBackups error:", e);
    }
  };

  const fetchVictimLogs = async () => {
    try {
      const res = await fetch(`${VICTIM_BASE}/api/logs?count=80`);
      const data = await res.json();
      if (data.success) setVictimLogs(data.logs || []);
    } catch (e) {
      console.error("fetchVictimLogs error:", e);
    }
  };

  const fetchMemoryDumps = async () => {
    try {
      const res = await fetch(`${VICTIM_BASE}/api/memory-dumps`);
      const data = await res.json();
      if (data.success) setMemoryDumps(data.dumps || []);
    } catch (e) {
      console.error("fetchMemoryDumps error:", e);
    }
  };

  const addTimelineEvent = (message, type = "info") => {
    const event = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      message,
      type,
      timestamp: new Date().toISOString()
    };
    setTimelineEvents(prev => [event, ...prev.slice(0, 19)]); // Keep last 20
  };

  // =========================
  // ENCRYPTION
  // =========================
  const handleEncryptClick = async () => {
    if (!targetFolder) {
      setUiNotice({ type: "error", text: "Please enter target folder" });
      return;
    }

    setIsLoading(true);
    setIsLoadingAction("encrypt");
    addTimelineEvent(`🔒 Starting encryption: ${targetFolder}`, "warning");

    try {
      // Check if folder exists by trying to create a test backup first
      const testRes = await fetch(`${VICTIM_BASE}/api/backups/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          targetFolder, 
          backupType: "test_before_encryption" 
        })
      });
      
      const testData = await testRes.json();
      
      if (!testData.success) {
        throw new Error(`Folder check failed: ${testData.error || 'Folder may not exist'}`);
      }

      // Now proceed with encryption
      addTimelineEvent("✅ Pre-check passed, starting encryption...", "info");

      const res = await fetch(`${VICTIM_BASE}/api/ransomware/encrypt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetFolder })
      });

      const data = await res.json();

      if (data.success) {
        const successMsg = `✅ Encrypted ${data.encryptedFiles || 0} files in ${targetFolder}`;
        setUiNotice({ type: "success", text: successMsg });
        addTimelineEvent(successMsg, "success");
        
        setLastSimulation({
          folder: targetFolder,
          encryptedFiles: data.encryptedFiles || 0,
          restoredFiles: 0,
          success: true,
          victimIp: "192.168.30.186",
          keyLocation: data.keyLocation,
          timestamp: new Date().toISOString(),
          backupInfo: data.backup
        });

        // Refresh data
        fetchVictimBackups();
        fetchVictimLogs();
        fetchMemoryDumps();
      } else {
        const errorMsg = `❌ Encryption failed: ${data.error || 'Unknown error'}`;
        setUiNotice({ type: "error", text: errorMsg });
        addTimelineEvent(errorMsg, "error");
        
        setLastSimulation({
          folder: targetFolder,
          encryptedFiles: 0,
          restoredFiles: 0,
          success: false,
          victimIp: "192.168.30.186",
          error: data.error,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      const errorMsg = `❌ Encryption error: ${error.message}`;
      setUiNotice({ type: "error", text: errorMsg });
      addTimelineEvent(errorMsg, "error");
      console.error("Encryption error:", error);
    } finally {
      setIsLoading(false);
      setIsLoadingAction("");
    }
  };

  // =========================
  // DECRYPTION
  // =========================
  const handleDecryptClick = async () => {
    if (!targetFolder) {
      setUiNotice({ type: "error", text: "Please enter target folder" });
      return;
    }

    setIsLoading(true);
    setIsLoadingAction("decrypt");
    addTimelineEvent(`🔓 Starting decryption: ${targetFolder}`, "info");

    try {
      const res = await fetch(`${VICTIM_BASE}/api/ransomware/decrypt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetFolder })
      });

      const data = await res.json();

      if (data.success) {
        const successMsg = `✅ Decrypted ${data.decryptedFiles || 0} files in ${targetFolder}`;
        setUiNotice({ type: "success", text: successMsg });
        addTimelineEvent(successMsg, "success");
        
        setLastSimulation(prev => ({
          ...prev,
          folder: targetFolder,
          restoredFiles: data.decryptedFiles || 0,
          success: true,
          timestamp: new Date().toISOString()
        }));

        // Refresh data
        fetchVictimLogs();
        fetchMemoryDumps();
      } else {
        const errorMsg = `❌ Decryption failed: ${data.error || 'Unknown error'}`;
        setUiNotice({ type: "error", text: errorMsg });
        addTimelineEvent(errorMsg, "error");
        
        setLastSimulation({
          folder: targetFolder,
          encryptedFiles: 0,
          restoredFiles: 0,
          success: false,
          victimIp: "192.168.30.186",
          error: data.error,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      const errorMsg = `❌ Decryption error: ${error.message}`;
      setUiNotice({ type: "error", text: errorMsg });
      addTimelineEvent(errorMsg, "error");
      console.error("Decryption error:", error);
    } finally {
      setIsLoading(false);
      setIsLoadingAction("");
    }
  };

  // =========================
  // Backup actions
  // =========================
  const handleDownloadBackup = async (backup) => {
    try {
      const url = `${VICTIM_BASE}/api/backups/download/${encodeURIComponent(backup.name)}`;
      
      // Create hidden link
      const link = document.createElement('a');
      link.href = url;
      link.download = backup.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setUiNotice({ type: "success", text: `⬇️ Downloading: ${backup.name}` });
      addTimelineEvent(`⬇️ Started download: ${backup.name}`, "info");
    } catch (e) {
      setUiNotice({ type: "error", text: `Download failed: ${e.message}` });
    }
  };

  const handleDeleteBackup = async (backup) => {
    if (!window.confirm(`Delete backup "${backup.name}"?`)) return;
    
    try {
      const res = await fetch(
        `${VICTIM_BASE}/api/backups/${encodeURIComponent(backup.name)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      
      if (data.success) {
        setUiNotice({ type: "success", text: `🗑️ Deleted: ${backup.name}` });
        addTimelineEvent(`🗑️ Deleted backup: ${backup.name}`, "warning");
        fetchVictimBackups();
      } else {
        setUiNotice({
          type: "error",
          text: `Delete failed: ${data.error || "unknown"}`
        });
      }
    } catch (e) {
      setUiNotice({ type: "error", text: `Delete failed: ${e.message}` });
    }
  };

  // ✅ Restore to ORIGINAL folder
  const handleRestoreFromBackup = async (backup) => {
    try {
      setIsLoading(true);
      setUiNotice({ type: "info", text: `🔄 Restoring: ${backup.name} ...` });
      addTimelineEvent(`🔄 Starting restore: ${backup.name}`, "info");

      const res = await fetch(`${VICTIM_BASE}/api/backups/restore-original`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backupFilename: backup.name }),
      });

      const data = await res.json();

      if (data.success) {
        setUiNotice({
          type: "success",
          text: `✅ Restored ${data.restoredFiles} files to: ${data.restoreFolder}`
        });
        
        addTimelineEvent(`✅ Restored ${data.restoredFiles} files to original folder`, "success");

        setLastSimulation({
          folder: data.restoreFolder,
          encryptedFiles: lastSimulation?.encryptedFiles || 0,
          restoredFiles: data.restoredFiles || 0,
          success: true,
          victimIp: "192.168.30.186",
          backupInfo: { filename: backup.name },
          timestamp: new Date().toISOString(),
        });

        // Refresh
        fetchVictimLogs();
        fetchVictimBackups();
        fetchMemoryDumps();
      } else {
        setUiNotice({
          type: "error",
          text: `❌ Restore failed: ${data.error || "unknown"}`
        });
        addTimelineEvent(`❌ Restore failed: ${data.error}`, "error");
      }
    } catch (e) {
      setUiNotice({ type: "error", text: `Restore failed: ${e.message}` });
      addTimelineEvent(`❌ Restore error: ${e.message}`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Restore to SPECIFIC folder
  const handleRestoreToFolder = async (backup) => {
    const folder = prompt("Enter restore folder path:", 
      "C:\\Users\\sanan\\Desktop\\Restored_Files");
    
    if (!folder) return;
    
    try {
      setIsLoading(true);
      setUiNotice({ type: "info", text: `🔄 Restoring to: ${folder} ...` });
      addTimelineEvent(`🔄 Starting restore to: ${folder}`, "info");

      const res = await fetch(`${VICTIM_BASE}/api/backups/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          backupFilename: backup.name,
          restoreFolder: folder 
        }),
      });

      const data = await res.json();

      if (data.success) {
        setUiNotice({
          type: "success",
          text: `✅ Restored ${data.restoredFiles} files to: ${folder}`
        });
        
        addTimelineEvent(`✅ Restored ${data.restoredFiles} files to ${folder}`, "success");

        setLastSimulation({
          folder: folder,
          encryptedFiles: lastSimulation?.encryptedFiles || 0,
          restoredFiles: data.restoredFiles || 0,
          success: true,
          victimIp: "192.168.30.186",
          backupInfo: { filename: backup.name },
          timestamp: new Date().toISOString(),
        });

        fetchVictimLogs();
        fetchMemoryDumps();
      } else {
        setUiNotice({
          type: "error",
          text: `❌ Restore failed: ${data.error || "unknown"}`
        });
      }
    } catch (e) {
      setUiNotice({ type: "error", text: `Restore failed: ${e.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  // =========================
  // MANUAL BACKUP
  // =========================
  const handleCreateBackup = async () => {
    if (!targetFolder) {
      setUiNotice({ type: "error", text: "Please enter target folder" });
      return;
    }

    setIsLoading(true);
    addTimelineEvent(`💾 Creating manual backup: ${targetFolder}`, "info");

    try {
      const res = await fetch(`${VICTIM_BASE}/api/backups/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          targetFolder,
          backupType: "manual_backup"
        }),
      });

      const data = await res.json();

      if (data.success) {
        setUiNotice({
          type: "success",
          text: `✅ Backup created: ${data.backup?.filename}`
        });
        
        addTimelineEvent(`✅ Backup created: ${data.backup?.filename}`, "success");
        fetchVictimBackups();
        fetchVictimLogs();
      } else {
        setUiNotice({
          type: "error",
          text: `❌ Backup failed: ${data.error || "unknown"}`
        });
      }
    } catch (e) {
      setUiNotice({ type: "error", text: `Backup failed: ${e.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  // =========================
  // Init
  // =========================
  useEffect(() => {
    // Initial data fetch
    const initData = async () => {
      await fetchVictimStatus();
      await fetchVictimBackups();
      await fetchVictimLogs();
      await fetchMemoryDumps();
      
      // Add welcome event
      addTimelineEvent("🚀 Simulation Dashboard Initialized", "info");
    };

    initData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchVictimBackups();
      fetchVictimLogs();
    }, 30000);

    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, []);

  // =========================
  // Render
  // =========================
  return (
    <div className="simulation-page">
      <header className="simulation-header">
        <h1>🔒 Ransomware Simulation & Response Orchestrator</h1>
        <p>
          Complete simulation with Encryption, Decryption, Backup & Restore workflow
        </p>
        {victimStatus && (
          <div className="status-badge">
            <span className={`status-dot ${victimStatus.status === 'online' ? 'online' : 'offline'}`}></span>
            Victim Agent: {victimStatus.status.toUpperCase()} | Port: {victimStatus.port}
          </div>
        )}
      </header>

      {uiNotice && (
        <div className={`sim-notice sim-notice-${uiNotice.type}`}>
          <span>{uiNotice.text}</span>
          <button className="sim-notice-close" onClick={() => setUiNotice(null)}>
            ✕
          </button>
        </div>
      )}

      <div className="simulation-layout">
        {/* LEFT */}
        <div className="simulation-left">
          {/* Controls */}
          <div className="sim-card">
            <h2>🕹️ Simulation Controls</h2>

            <div className="sim-input-group">
              <div className="sim-input-single">
                <div className="sim-input-field">
                  <label>🎯 Target Folder (Victim Machine):</label>
                  <input
                    type="text"
                    value={targetFolder}
                    onChange={(e) => setTargetFolder(e.target.value)}
                    placeholder="C:\\path\\to\\folder"
                    className="sim-input sim-input-large"
                  />
                  <div className="sim-input-hint">Full path on victim (192.168.30.186)</div>
                </div>
              </div>

              <div className="sim-settings">
                <div className="sim-setting">
                  <label>
                    <input
                      type="checkbox"
                      checked={autoBackup}
                      onChange={(e) => setAutoBackup(e.target.checked)}
                    />
                    <span>🔄 Auto-backup before encryption</span>
                  </label>
                </div>
                <div className="sim-setting">
                  <label>
                    <input
                      type="checkbox"
                      checked={captureMemory}
                      onChange={(e) => setCaptureMemory(e.target.checked)}
                    />
                    <span>🧠 Capture memory dumps</span>
                  </label>
                </div>
              </div>

              <div className="sim-folder-info">
                <div className="sim-folder-warning">
                  ⚠️ Default folder: Desktop\Ransomware_Kill_Dumps (create this folder on victim)
                </div>
              </div>
            </div>

            <div className="sim-controls">
              <button
                className={`sim-btn sim-btn-danger ${isLoading && isLoadingAction === "encrypt" ? "loading" : ""}`}
                onClick={handleEncryptClick}
                disabled={isLoading}
              >
                {isLoading && isLoadingAction === "encrypt" ? "🔄 Encrypting..." : "🔒 Encrypt Folder"}
              </button>

              <button
                className={`sim-btn sim-btn-success ${isLoading && isLoadingAction === "decrypt" ? "loading" : ""}`}
                onClick={handleDecryptClick}
                disabled={isLoading}
              >
                {isLoading && isLoadingAction === "decrypt" ? "🔄 Decrypting..." : "🔓 Decrypt Folder"}
              </button>

              <button
                className="sim-btn sim-btn-info"
                onClick={handleCreateBackup}
                disabled={isLoading}
              >
                💾 Create Backup
              </button>
            </div>

            <div className="sim-controls-secondary">
              <button
                className="sim-btn sim-btn-secondary"
                onClick={() => {
                  fetchVictimBackups();
                  setShowVictimBackups(!showVictimBackups);
                }}
              >
                💾 Victim Backups ({victimBackups.length})
              </button>

              <button
                className="sim-btn sim-btn-secondary"
                onClick={() => {
                  fetchVictimLogs();
                  setShowLogs(!showLogs);
                }}
              >
                📋 Logs ({victimLogs.length})
              </button>

              <button
                className="sim-btn sim-btn-secondary"
                onClick={() => {
                  fetchMemoryDumps();
                  setShowMemoryDumps(!showMemoryDumps);
                }}
              >
                🧠 Memory ({memoryDumps.length})
              </button>

              <button
                className="sim-btn sim-btn-secondary"
                onClick={() => setShowLocalBackups(!showLocalBackups)}
              >
                🔄 Refresh All
              </button>
            </div>

            <p className="sim-note">
              💡 Note: All operations happen on victim machine ({VICTIM_BASE})
            </p>
          </div>

          {/* Summary */}
          <div className="sim-card">
            <h2>📊 Last Operation Summary</h2>

            <div className="sim-summary-grid">
              <div className="sim-summary-item">
                <span className="sim-summary-label">🎯 Target Folder:</span>{" "}
                <span className="sim-summary-value sim-summary-folder">
                  {lastSimulation?.folder || targetFolder}
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">🔒 Encrypted:</span>{" "}
                <span className="sim-summary-value">
                  {lastSimulation ? `${lastSimulation.encryptedFiles} files` : "—"}
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">🔓 Restored:</span>{" "}
                <span
                  className={`sim-summary-value ${
                    lastSimulation?.success ? "sim-summary-ok" : ""
                  }`}
                >
                  {lastSimulation ? `${lastSimulation.restoredFiles} files` : "—"}
                </span>
              </div>

              {lastSimulation?.keyLocation && (
                <div className="sim-summary-item">
                  <span className="sim-summary-label">🔑 Key Location:</span>{" "}
                  <span className="sim-summary-value">
                    {lastSimulation.keyLocation}
                  </span>
                </div>
              )}

              <div className="sim-summary-item">
                <span className="sim-summary-label">🖥️ Victim:</span>{" "}
                <span className="sim-summary-value">
                  {lastSimulation?.victimIp || "192.168.30.186"}
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">📅 Time:</span>{" "}
                <span className="sim-summary-value">
                  {lastSimulation?.timestamp
                    ? new Date(lastSimulation.timestamp).toLocaleTimeString()
                    : "—"}
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">✅ Status:</span>{" "}
                <span
                  className={`sim-summary-value ${
                    lastSimulation?.success ? "sim-summary-ok" : "sim-summary-error"
                  }`}
                >
                  {lastSimulation ? (lastSimulation.success ? "SUCCESS" : "FAILED") : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Victim Backups */}
          {showVictimBackups && (
            <div className="backup-card victim-backups">
              <div className="backup-card-header">
                <div>
                  <h3>📁 Victim Backups (192.168.30.186)</h3>
                  <p>Auto-created before encryption + manual backups</p>
                </div>
                <button className="backup-close-btn" onClick={() => setShowVictimBackups(false)}>
                  Close
                </button>
              </div>

              {victimBackups.length === 0 ? (
                <div className="backup-status">No backups found on victim machine.</div>
              ) : (
                <div className="backup-table-wrapper">
                  <table className="backup-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Backup File</th>
                        <th>Size</th>
                        <th>Created</th>
                        <th>Type</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {victimBackups.map((backup, idx) => (
                        <tr key={backup.id || backup.name}>
                          <td>{idx + 1}</td>
                          <td>
                            <div className="backup-file-info">
                              <div className="backup-filename" title={backup.name}>
                                {backup.name}
                              </div>
                              <div className="backup-folder" title={backup.targetFolder}>
                                {backup.targetFolder?.length > 30
                                  ? backup.targetFolder.substring(0, 30) + "..."
                                  : backup.targetFolder}
                              </div>
                            </div>
                          </td>
                          <td>{backup.sizeFormatted}</td>
                          <td>{new Date(backup.timestamp).toLocaleTimeString()}</td>
                          <td>
                            <span className={`backup-type-tag ${backup.backupType}`}>
                              {backup.backupType}
                            </span>
                          </td>
                          <td>
                            <div className="backup-actions">
                              <button
                                className="backup-action-btn backup-download"
                                onClick={() => handleDownloadBackup(backup)}
                                title="Download"
                              >
                                ⬇️
                              </button>
                              <button
                                className="backup-action-btn backup-restore"
                                onClick={() => handleRestoreFromBackup(backup)}
                                title="Restore to original folder"
                              >
                                🔄
                              </button>
                              <button
                                className="backup-action-btn backup-restore-to"
                                onClick={() => handleRestoreToFolder(backup)}
                                title="Restore to specific folder"
                              >
                                📁
                              </button>
                              <button
                                className="backup-action-btn backup-delete"
                                onClick={() => handleDeleteBackup(backup)}
                                title="Delete"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="backup-stats">
                <span>Total: {victimBackups.length} backups</span>
                <button 
                  className="sim-btn sim-btn-small"
                  onClick={fetchVictimBackups}
                >
                  Refresh
                </button>
              </div>
            </div>
          )}

          {/* Logs */}
          {showLogs && (
            <div className="backup-card logs-panel">
              <div className="backup-card-header">
                <div>
                  <h3>📋 Victim Logs</h3>
                  <p>Activity logs from victim machine</p>
                </div>
                <button className="backup-close-btn" onClick={() => setShowLogs(false)}>
                  Close
                </button>
              </div>

              <div className="logs-list">
                {victimLogs.slice(0, 50).map((log, idx) => (
                  <div key={idx} className={`log-entry log-${(log.level || "info").toLowerCase()}`}>
                    <div className="log-time">{new Date(log.timestamp).toLocaleTimeString()}</div>
                    <div className="log-level">{log.level}</div>
                    <div className="log-message">{log.message}</div>

                    {log.data && Object.keys(log.data).length > 0 && (
                      <div className="log-data">
                        <details>
                          <summary>Data</summary>
                          <pre>{JSON.stringify(log.data, null, 2)}</pre>
                        </details>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Memory dumps */}
          {showMemoryDumps && (
            <div className="backup-card memory-dumps-panel">
              <div className="backup-card-header">
                <div>
                  <h3>🧠 Memory Dumps</h3>
                  <p>Memory captures from victim</p>
                </div>
                <button className="backup-close-btn" onClick={() => setShowMemoryDumps(false)}>
                  Close
                </button>
              </div>

              <div className="dumps-list">
                {memoryDumps.map((dump, idx) => (
                  <div key={dump.id || idx} className="dump-entry">
                    <div className="dump-header">
                      <span className="dump-name">{dump.filename}</span>
                      <span className="dump-size">{dump.sizeFormatted}</span>
                    </div>
                    <div className="dump-meta">
                      <span>Time: {new Date(dump.timestamp).toLocaleString()}</span>
                      <span className="dump-process">{dump.processName || 'unknown'}</span>
                    </div>
                    <div className="dump-preview">
                      <pre>{dump.content?.substring(0, 200)}...</pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div className="simulation-right">
          <div className="sim-card sim-timeline-card">
            <h2>🕒 Incident Timeline (Live)</h2>
            <div className="timeline-controls">
              <button 
                className="timeline-btn"
                onClick={() => setTimelineEvents([])}
              >
                Clear
              </button>
            </div>
            <ul className="sim-timeline">
              {timelineEvents.length === 0 ? (
                <li>
                  <span className="sim-timeline-time">—</span>
                  <div className="sim-timeline-body">
                    <div className="sim-timeline-title">
                      No events yet. Start simulation to see timeline.
                    </div>
                  </div>
                </li>
              ) : (
                timelineEvents.map((event) => (
                  <li key={event.id} className={`timeline-event-${event.type}`}>
                    <span className="sim-timeline-time">{event.time}</span>
                    <div className="sim-timeline-body">
                      <div className="sim-timeline-title">{event.message}</div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="sim-card stats-card">
            <h3>📈 Quick Stats</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value">{victimBackups.length}</div>
                <div className="stat-label">Backups</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{victimLogs.length}</div>
                <div className="stat-label">Logs</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{memoryDumps.length}</div>
                <div className="stat-label">Memory Dumps</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">{lastSimulation?.restoredFiles || 0}</div>
                <div className="stat-label">Last Restored</div>
              </div>
            </div>
            
            {victimStatus?.python && (
              <div className="python-status">
                <h4>🐍 Python Status</h4>
                <div className="status-item">
                  <span>Python:</span>
                  <span className={victimStatus.python.available ? "status-good" : "status-bad"}>
                    {victimStatus.python.available ? "Available" : "Not Available"}
                  </span>
                </div>
                <div className="status-item">
                  <span>Cryptography:</span>
                  <span className={victimStatus.python.cryptography ? "status-good" : "status-bad"}>
                    {victimStatus.python.cryptography ? "Installed" : "Not Installed"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}