// src/pages/Simulation.js
import React, { useState, useEffect } from "react";
import "../style/simulation.css";
import "../style/logs.css";

// Server base URL (proxy server)
const SERVER_BASE = "http://localhost:5000"; // veya proxy server'ınızın adresi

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
  const [selectedVictim, setSelectedVictim] = useState("windows");
  const [targetFolder, setTargetFolder] = useState(
    "C:\\Users\\sanan\\Desktop\\Ransomware_Kill_Dumps"
  );
  const [autoBackup, setAutoBackup] = useState(true);
  const [captureMemory, setCaptureMemory] = useState(true);

  // Victim options
  const [victimOptions, setVictimOptions] = useState([
    { value: "windows", label: "🖥️ Windows Victim (192.168.30.186)" },
    { value: "linux", label: "🐧 Linux Victim (192.168.30.191)" }
  ]);

  // Last summary
  const [lastSimulation, setLastSimulation] = useState(null);
  const [timelineEvents, setTimelineEvents] = useState([]);

  // Victim IP gösterimi için helper
  const getVictimDisplay = () => {
    return selectedVictim === 'windows' 
      ? "192.168.30.186 (Windows)" 
      : "192.168.30.191 (Linux)";
  };

  // Victim tipi değiştiğinde target folder'ı güncelle
  useEffect(() => {
    if (selectedVictim === 'windows') {
      setTargetFolder("C:\\Users\\sanan\\Desktop\\Ransomware_Kill_Dumps");
    } else {
      setTargetFolder("/home/user/Ransomware_Kill_Dumps");
    }
  }, [selectedVictim]);

  // =========================
  // Fetch victim data (type parametresi ile)
  // =========================
  const fetchVictimStatus = async () => {
    try {
      const res = await fetch(`${SERVER_BASE}/api/victim/status?type=${selectedVictim}`);
      const data = await res.json();
      setVictimStatus(data);
      
      // Add timeline event
      addTimelineEvent(`✅ ${getVictimDisplay()} agent connected`, "success");
    } catch (e) {
      console.error("fetchVictimStatus error:", e);
      addTimelineEvent(`❌ ${getVictimDisplay()} connection failed`, "error");
    }
  };

  const fetchVictimBackups = async () => {
    try {
      const res = await fetch(`${SERVER_BASE}/api/victim/backups?type=${selectedVictim}`);
      const data = await res.json();
      if (data.success) {
        setVictimBackups(data.backups || []);
        addTimelineEvent(`📊 Loaded ${data.backups?.length || 0} backups from ${getVictimDisplay()}`, "info");
      }
    } catch (e) {
      console.error("fetchVictimBackups error:", e);
    }
  };

  const fetchVictimLogs = async () => {
    try {
      const res = await fetch(`${SERVER_BASE}/api/victim/logs?type=${selectedVictim}&count=80`);
      const data = await res.json();
      if (data.success) setVictimLogs(data.logs || []);
    } catch (e) {
      console.error("fetchVictimLogs error:", e);
    }
  };

  const fetchMemoryDumps = async () => {
    try {
      const res = await fetch(`${SERVER_BASE}/api/victim/memory-dumps?type=${selectedVictim}`);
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
  // ENCRYPTION (DÜZƏLİŞ EDİLMİŞ - backup öncəsi yoxlama ilə)
  // =========================
  const handleEncryptClick = async () => {
    if (!targetFolder) {
      setUiNotice({ type: "error", text: "Please enter target folder" });
      return;
    }

    setIsLoading(true);
    setIsLoadingAction("encrypt");
    addTimelineEvent(`🔒 Starting encryption on ${getVictimDisplay()}: ${targetFolder}`, "warning");

    try {
      // 1. ƏVVƏLCƏ backup yarat (əgər autoBackup aktivdirsə)
      let backupResult = null;
      if (autoBackup) {
        try {
          addTimelineEvent("💾 Creating pre-encryption backup...", "info");
          
          const backupRes = await fetch(`${SERVER_BASE}/api/victim/backups/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              targetFolder, 
              backupType: "pre_encryption",
              type: selectedVictim
            })
          });
          
          backupResult = await backupRes.json();
          
          if (backupResult.success) {
            addTimelineEvent(`✅ Backup created: ${backupResult.backup?.filename || 'unknown'}`, "success");
          } else {
            addTimelineEvent(`⚠️ Backup creation failed: ${backupResult.error || 'unknown'}`, "warning");
          }
        } catch (backupError) {
          addTimelineEvent(`⚠️ Backup error: ${backupError.message}`, "warning");
        }
      }

      // 2. Şifrələməni başlat
      addTimelineEvent("🔐 Starting encryption process...", "info");

      const res = await fetch(`${SERVER_BASE}/api/victim/encrypt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          targetFolder,
          type: selectedVictim
        })
      });

      const data = await res.json();

      if (data.success) {
        const successMsg = `✅ Encrypted ${data.encryptedFiles || 0} files on ${getVictimDisplay()} in ${targetFolder}`;
        setUiNotice({ type: "success", text: successMsg });
        addTimelineEvent(successMsg, "success");
        
        setLastSimulation({
          folder: targetFolder,
          encryptedFiles: data.encryptedFiles || 0,
          restoredFiles: 0,
          success: true,
          victimIp: data.victimIp,
          victimType: selectedVictim,
          keyLocation: data.keyLocation,
          timestamp: new Date().toISOString(),
          backupInfo: backupResult?.backup || data.backup
        });

        // Refresh data
        fetchVictimBackups();
        fetchVictimLogs();
        fetchMemoryDumps();
      } else {
        const errorMsg = `❌ Encryption failed on ${getVictimDisplay()}: ${data.error || 'Unknown error'}`;
        setUiNotice({ type: "error", text: errorMsg });
        addTimelineEvent(errorMsg, "error");
        
        setLastSimulation({
          folder: targetFolder,
          encryptedFiles: 0,
          restoredFiles: 0,
          success: false,
          victimIp: getVictimDisplay(),
          victimType: selectedVictim,
          error: data.error,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      const errorMsg = `❌ Encryption error on ${getVictimDisplay()}: ${error.message}`;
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
    addTimelineEvent(`🔓 Starting decryption on ${getVictimDisplay()}: ${targetFolder}`, "info");

    try {
      const res = await fetch(`${SERVER_BASE}/api/victim/decrypt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          targetFolder,
          type: selectedVictim
        })
      });

      const data = await res.json();

      if (data.success) {
        const successMsg = `✅ Decrypted ${data.decryptedFiles || 0} files on ${getVictimDisplay()} in ${targetFolder}`;
        setUiNotice({ type: "success", text: successMsg });
        addTimelineEvent(successMsg, "success");
        
        setLastSimulation(prev => ({
          ...prev,
          folder: targetFolder,
          restoredFiles: data.decryptedFiles || 0,
          success: true,
          victimIp: data.victimIp,
          victimType: selectedVictim,
          timestamp: new Date().toISOString()
        }));

        // Refresh data
        fetchVictimLogs();
        fetchMemoryDumps();
      } else {
        const errorMsg = `❌ Decryption failed on ${getVictimDisplay()}: ${data.error || 'Unknown error'}`;
        setUiNotice({ type: "error", text: errorMsg });
        addTimelineEvent(errorMsg, "error");
        
        setLastSimulation({
          folder: targetFolder,
          encryptedFiles: 0,
          restoredFiles: 0,
          success: false,
          victimIp: getVictimDisplay(),
          victimType: selectedVictim,
          error: data.error,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      const errorMsg = `❌ Decryption error on ${getVictimDisplay()}: ${error.message}`;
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
      const url = `${SERVER_BASE}/api/victim/backups/download/${encodeURIComponent(backup.name)}?type=${selectedVictim}`;
      
      // Create hidden link
      const link = document.createElement('a');
      link.href = url;
      link.download = backup.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setUiNotice({ type: "success", text: `⬇️ Downloading from ${getVictimDisplay()}: ${backup.name}` });
      addTimelineEvent(`⬇️ Started download from ${getVictimDisplay()}: ${backup.name}`, "info");
    } catch (e) {
      setUiNotice({ type: "error", text: `Download failed: ${e.message}` });
    }
  };

  const handleDeleteBackup = async (backup) => {
    if (!window.confirm(`Delete backup "${backup.name}" from ${getVictimDisplay()}?`)) return;
    
    try {
      const res = await fetch(
        `${SERVER_BASE}/api/victim/backups/${encodeURIComponent(backup.name)}?type=${selectedVictim}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      
      if (data.success) {
        setUiNotice({ type: "success", text: `🗑️ Deleted from ${getVictimDisplay()}: ${backup.name}` });
        addTimelineEvent(`🗑️ Deleted backup from ${getVictimDisplay()}: ${backup.name}`, "warning");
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

  // ✅ Restore to ORIGINAL folder (DÜZƏLİŞ EDİLMİŞ)
  const handleRestoreFromBackup = async (backup) => {
    try {
      setIsLoading(true);
      setUiNotice({ type: "info", text: `🔄 Restoring from ${getVictimDisplay()}: ${backup.name} ...` });
      addTimelineEvent(`🔄 Starting restore from ${getVictimDisplay()}: ${backup.name}`, "info");

      // Əvvəlcə backup metadata-sını al
      const backupInfo = victimBackups.find(b => b.name === backup.name);
      const originalFolder = backupInfo?.targetFolder || targetFolder;

      const res = await fetch(`${SERVER_BASE}/api/victim/backups/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          backupFilename: backup.name,
          restoreFolder: originalFolder,
          type: selectedVictim
        }),
      });

      const data = await res.json();

      if (data.success) {
        setUiNotice({
          type: "success",
          text: `✅ Restored ${data.restoredFiles || 0} files on ${getVictimDisplay()} to: ${originalFolder}`
        });
        
        addTimelineEvent(`✅ Restored ${data.restoredFiles || 0} files on ${getVictimDisplay()} to ${originalFolder}`, "success");

        setLastSimulation({
          folder: originalFolder,
          encryptedFiles: lastSimulation?.encryptedFiles || 0,
          restoredFiles: data.restoredFiles || 0,
          success: true,
          victimIp: getVictimDisplay(),
          victimType: selectedVictim,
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
          text: `❌ Restore failed on ${getVictimDisplay()}: ${data.error || "unknown"}`
        });
        addTimelineEvent(`❌ Restore failed on ${getVictimDisplay()}: ${data.error}`, "error");
      }
    } catch (e) {
      setUiNotice({ type: "error", text: `Restore failed: ${e.message}` });
      addTimelineEvent(`❌ Restore error on ${getVictimDisplay()}: ${e.message}`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Restore to SPECIFIC folder
  const handleRestoreToFolder = async (backup) => {
    const defaultFolder = selectedVictim === 'windows' 
      ? "C:\\Users\\sanan\\Desktop\\Restored_Files"
      : "/home/user/Restored_Files";
    
    const folder = prompt(`Enter restore folder path on ${selectedVictim}:`, defaultFolder);
    
    if (!folder) return;
    
    try {
      setIsLoading(true);
      setUiNotice({ type: "info", text: `🔄 Restoring to: ${folder} ...` });
      addTimelineEvent(`🔄 Starting restore to: ${folder}`, "info");

      const res = await fetch(`${SERVER_BASE}/api/victim/backups/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          backupFilename: backup.name,
          restoreFolder: folder,
          type: selectedVictim
        }),
      });

      const data = await res.json();

      if (data.success) {
        setUiNotice({
          type: "success",
          text: `✅ Restored ${data.restoredFiles || 0} files to: ${folder}`
        });
        
        addTimelineEvent(`✅ Restored ${data.restoredFiles || 0} files to ${folder}`, "success");

        setLastSimulation({
          folder: folder,
          encryptedFiles: lastSimulation?.encryptedFiles || 0,
          restoredFiles: data.restoredFiles || 0,
          success: true,
          victimIp: getVictimDisplay(),
          victimType: selectedVictim,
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
      const res = await fetch(`${SERVER_BASE}/api/victim/backups/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          targetFolder,
          backupType: "manual_backup",
          type: selectedVictim
        }),
      });

      const data = await res.json();

      if (data.success) {
        setUiNotice({
          type: "success",
          text: `✅ Backup created on ${getVictimDisplay()}: ${data.backup?.filename || 'unknown'}`
        });
        
        addTimelineEvent(`✅ Backup created on ${getVictimDisplay()}: ${data.backup?.filename || 'unknown'}`, "success");
        fetchVictimBackups();
        fetchVictimLogs();
      } else {
        setUiNotice({
          type: "error",
          text: `❌ Backup failed on ${getVictimDisplay()}: ${data.error || "unknown"}`
        });
      }
    } catch (e) {
      setUiNotice({ type: "error", text: `Backup failed: ${e.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  // =========================
  // Victim değiştiğinde verileri yenile
  // =========================
  useEffect(() => {
    const refreshData = async () => {
      await fetchVictimStatus();
      await fetchVictimBackups();
      await fetchVictimLogs();
      await fetchMemoryDumps();
      
      addTimelineEvent(`🔄 Switched to ${getVictimDisplay()}`, "info");
    };

    if (selectedVictim) {
      refreshData();
    }
  }, [selectedVictim]);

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
        
        {/* Victim selection dropdown */}
        <div className="victim-selector">
          <label>🎯 Select Victim Machine:</label>
          <select 
            value={selectedVictim}
            onChange={(e) => setSelectedVictim(e.target.value)}
            className="victim-select"
          >
            {victimOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {victimStatus && (
          <div className="status-badge">
            <span className={`status-dot ${victimStatus.status === 'online' ? 'online' : 'offline'}`}></span>
            {getVictimDisplay()} | Status: {victimStatus.status?.toUpperCase() || 'UNKNOWN'} | Port: {victimStatus.port || '5001'}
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
              {/* Victim info */}
              <div className="victim-info">
                <div className="victim-info-item">
                  <strong>Selected Victim:</strong> {getVictimDisplay()}
                </div>
                <div className="victim-info-item">
                  <strong>Python Status:</strong> 
                  <span className={victimStatus?.python?.status === 'READY' ? 'status-good' : 'status-bad'}>
                    {victimStatus?.python?.status || 'Checking...'}
                  </span>
                </div>
              </div>

              <div className="sim-input-single">
                <div className="sim-input-field">
                  <label>🎯 Target Folder (on {selectedVictim === 'windows' ? 'Windows' : 'Linux'}):</label>
                  <input
                    type="text"
                    value={targetFolder}
                    onChange={(e) => setTargetFolder(e.target.value)}
                    placeholder={selectedVictim === 'windows' ? "C:\\path\\to\\folder" : "/home/user/folder"}
                    className="sim-input sim-input-large"
                  />
                  <div className="sim-input-hint">
                    Full path on victim machine
                    {selectedVictim === 'windows' ? ' (e.g., C:\\Users\\...) ' : ' (e.g., /home/user/...)'}
                  </div>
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
                  {selectedVictim === 'windows' 
                    ? "⚠️ Default Windows folder: Desktop\\Ransomware_Kill_Dumps"
                    : "⚠️ Default Linux folder: /home/user/Ransomware_Kill_Dumps"}
                </div>
              </div>
            </div>

            <div className="sim-controls">
              <button
                className={`sim-btn sim-btn-danger ${isLoading && isLoadingAction === "encrypt" ? "loading" : ""}`}
                onClick={handleEncryptClick}
                disabled={isLoading}
              >
                {isLoading && isLoadingAction === "encrypt" ? "🔄 Encrypting..." : `🔒 Encrypt on ${selectedVictim === 'windows' ? 'Windows' : 'Linux'}`}
              </button>

              <button
                className={`sim-btn sim-btn-success ${isLoading && isLoadingAction === "decrypt" ? "loading" : ""}`}
                onClick={handleDecryptClick}
                disabled={isLoading}
              >
                {isLoading && isLoadingAction === "decrypt" ? "🔄 Decrypting..." : `🔓 Decrypt on ${selectedVictim === 'windows' ? 'Windows' : 'Linux'}`}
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
                💾 {selectedVictim === 'windows' ? 'Windows' : 'Linux'} Backups ({victimBackups.length})
              </button>

              <button
                className="sim-btn sim-btn-secondary"
                onClick={() => {
                  fetchVictimLogs();
                  setShowLogs(!showLogs);
                }}
              >
                📋 {selectedVictim === 'windows' ? 'Windows' : 'Linux'} Logs ({victimLogs.length})
              </button>

              <button
                className="sim-btn sim-btn-secondary"
                onClick={() => {
                  fetchMemoryDumps();
                  setShowMemoryDumps(!showMemoryDumps);
                }}
              >
                🧠 {selectedVictim === 'windows' ? 'Windows' : 'Linux'} Memory ({memoryDumps.length})
              </button>

              <button
                className="sim-btn sim-btn-secondary"
                onClick={() => {
                  fetchVictimStatus();
                  fetchVictimBackups();
                  fetchVictimLogs();
                  fetchMemoryDumps();
                  addTimelineEvent(`🔄 Refreshed all data from ${getVictimDisplay()}`, "info");
                }}
              >
                🔄 Refresh All
              </button>
            </div>

            <p className="sim-note">
              💡 Note: All operations happen on selected victim machine ({getVictimDisplay()})
            </p>
          </div>

          {/* Summary */}
          <div className="sim-card">
            <h2>📊 Last Operation Summary</h2>

            <div className="sim-summary-grid">
              <div className="sim-summary-item">
                <span className="sim-summary-label">🎯 Target Victim:</span>{" "}
                <span className="sim-summary-value sim-summary-folder">
                  {lastSimulation?.victimType === 'windows' ? 'Windows' : 'Linux'} ({lastSimulation?.victimIp || getVictimDisplay()})
                </span>
              </div>

              <div className="sim-summary-item">
                <span className="sim-summary-label">📁 Target Folder:</span>{" "}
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
                  <h3>📁 {selectedVictim === 'windows' ? 'Windows' : 'Linux'} Backups ({getVictimDisplay()})</h3>
                  <p>Auto-created before encryption + manual backups</p>
                </div>
                {/* <button className="backup-close-btn" onClick={() => setShowVictimBackups(false)}>
                  Close
                </button> */}
              </div>

              {victimBackups.length === 0 ? (
                <div className="backup-status">No backups found on {getVictimDisplay()}.</div>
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
                                  : backup.targetFolder || 'Unknown folder'}
                              </div>
                            </div>
                          </td>
                          <td>{backup.sizeFormatted || 'Unknown'}</td>
                          <td>{backup.timestamp ? new Date(backup.timestamp).toLocaleTimeString() : 'Unknown'}</td>
                          <td>
                            <span className={`backup-type-tag ${backup.backupType}`}>
                              {backup.backupType || 'unknown'}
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
                <span>Total: {victimBackups.length} backups on {getVictimDisplay()}</span>
                {/* <button 
                  className="sim-btn sim-btn-small"
                  onClick={fetchVictimBackups}
                >
                  Refresh
                </button> */}
              </div>
            </div>
          )}

          {/* Logs */}
          {showLogs && (
            <div className="backup-card logs-panel">
              <div className="backup-card-header">
                <div>
                  <h3>📋 {selectedVictim === 'windows' ? 'Windows' : 'Linux'} Logs</h3>
                  <p>Activity logs from {getVictimDisplay()}</p>
                </div>
                {/* <button className="backup-close-btn" onClick={() => setShowLogs(false)}>
                  Close
                </button> */}
              </div>

              <div className="logs-list">
                {victimLogs.slice(0, 50).map((log, idx) => (
                  <div key={idx} className={`log-entry log-${(log.level || "info").toLowerCase()}`}>
                    <div className="log-time">{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : 'Unknown'}</div>
                    <div className="log-level">{log.level?.toUpperCase() || 'INFO'}</div>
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
                  <h3>🧠 {selectedVictim === 'windows' ? 'Windows' : 'Linux'} Memory Dumps</h3>
                  <p>Memory captures from {getVictimDisplay()}</p>
                </div>
                {/* <button className="backup-close-btn" onClick={() => setShowMemoryDumps(false)}>
                  Close
                </button> */}
              </div>

              <div className="dumps-list">
                {memoryDumps.map((dump, idx) => (
                  <div key={dump.id || idx} className="dump-entry">
                    <div className="dump-header">
                      <span className="dump-name">{dump.filename || `dump_${idx + 1}`}</span>
                      <span className="dump-size">{dump.sizeFormatted || 'Unknown size'}</span>
                    </div>
                    <div className="dump-meta">
                      <span>Time: {dump.timestamp ? new Date(dump.timestamp).toLocaleString() : 'Unknown'}</span>
                      <span className="dump-process">{dump.processName || 'unknown'}</span>
                    </div>
                    <div className="dump-preview">
                      <pre>{dump.content?.substring(0, 200) || 'No content available'}...</pre>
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
                <h4>🐍 Python Status on {getVictimDisplay()}</h4>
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