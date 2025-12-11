// src/pages/Logs.js

import React, { useEffect, useState, useCallback, useRef } from "react";
import "../style/logs.css";
import { useAssistant } from "../assistant/AssistantContext";

// backend URL (özündə necədirsə onu yaz)
const API_BASE = "http://192.168.30.85:5000";

export default function Logs() {
  const { setAttachedLog } = useAssistant(); // ⭐ AI konteksti

  // ==== ALL LOGS ====
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchText, setSearchText] = useState("");
  const [selectedSourcetype, setSelectedSourcetype] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");

  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");

  const [refreshInterval, setRefreshInterval] = useState(0); // ms

  // RAW pop-up üçün state
  const [selectedRaw, setSelectedRaw] = useState("");
  const [isRawModalOpen, setIsRawModalOpen] = useState(false);

  // datetime-local input refs (calendar açmaq üçün)
  const fromInputRef = useRef(null);
  const toInputRef = useRef(null);

  // ==== ALERTS ====
  const [alerts, setAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState("");

  const [fromAlertsTime, setFromAlertsTime] = useState("");
  const [toAlertsTime, setToAlertsTime] = useState("");

  const fromAlertsRef = useRef(null);
  const toAlertsRef = useRef(null);

  // ==== RAW MODAL ====
  const openRawModal = (raw) => {
    if (!raw) return;
    setSelectedRaw(raw);
    setIsRawModalOpen(true);
  };

  const closeRawModal = () => {
    setIsRawModalOpen(false);
    setSelectedRaw("");
  };

  // ==== Calendar helpers ====
  const openFromPicker = () => {
    if (!fromInputRef.current) return;
    if (fromInputRef.current.showPicker) {
      fromInputRef.current.showPicker();
    } else {
      fromInputRef.current.focus();
    }
  };

  const openToPicker = () => {
    if (!toInputRef.current) return;
    if (toInputRef.current.showPicker) {
      toInputRef.current.showPicker();
    } else {
      toInputRef.current.focus();
    }
  };

  const openFromAlertsPicker = () => {
    if (!fromAlertsRef.current) return;
    if (fromAlertsRef.current.showPicker) {
      fromAlertsRef.current.showPicker();
    } else {
      fromAlertsRef.current.focus();
    }
  };

  const openToAlertsPicker = () => {
    if (!toAlertsRef.current) return;
    if (toAlertsRef.current.showPicker) {
      toAlertsRef.current.showPicker();
    } else {
      toAlertsRef.current.focus();
    }
  };

  // ==== FETCH ALL LOGS ====
  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // === Time range validation ===
      if (fromTime && toTime) {
        const fromDate = new Date(fromTime);
        const toDate = new Date(toTime);

        if (fromDate > toDate) {
          setError("Invalid time range: 'From' is after 'To'.");
          setLoading(false);
          setLogs([]);
          return;
        }
      }

      const params = new URLSearchParams();

      if (searchText.trim() !== "") {
        params.append("search", searchText.trim());
      }

      if (selectedSourcetype !== "All") {
        params.append("sourcetype", selectedSourcetype);
      }

      if (selectedSource !== "All") {
        params.append("source", selectedSource);
      }

      if (fromTime) {
        params.append("from", new Date(fromTime).toISOString());
      }
      if (toTime) {
        params.append("to", new Date(toTime).toISOString());
      }

      const res = await fetch(`${API_BASE}/api/logs?${params.toString()}`);
      if (!res.ok) throw new Error("API error");

      const data = await res.json();
      setLogs(data);
    } catch (e) {
      console.error(e);
      setError("Failed to load logs from backend.");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [searchText, selectedSourcetype, selectedSource, fromTime, toTime]);

  // ==== FETCH ALERTS (bütün alertləri çək, time range-i React-də filter et) ====
  const fetchAlerts = useCallback(async () => {
    try {
      setAlertsLoading(true);
      setAlertsError("");

      // input validation
      if (fromAlertsTime && toAlertsTime) {
        const fromDate = new Date(fromAlertsTime);
        const toDate = new Date(toAlertsTime);
        if (fromDate > toDate) {
          setAlertsError("Invalid ALERTS time range: 'From' is after 'To'.");
          setAlerts([]);
          setAlertsLoading(false);
          return;
        }
      }

      const res = await fetch(`${API_BASE}/api/alerts`);
      if (!res.ok) throw new Error("API error");

      const data = await res.json();

      // === React tərəfində time filter ===
      let filtered = data;
      if (fromAlertsTime || toAlertsTime) {
        const fromMs = fromAlertsTime
          ? new Date(fromAlertsTime).getTime()
          : null;
        const toMs = toAlertsTime ? new Date(toAlertsTime).getTime() : null;

        filtered = data.filter((a) => {
          if (!a.time) return false;
          const t = new Date(a.time).getTime();
          if (Number.isNaN(t)) return false;
          if (fromMs !== null && t < fromMs) return false;
          if (toMs !== null && t > toMs) return false;
          return true;
        });
      }

      setAlerts(filtered);
    } catch (e) {
      console.error(e);
      setAlertsError("Failed to load alerts from backend.");
      setAlerts([]);
    } finally {
      setAlertsLoading(false);
    }
  }, [fromAlertsTime, toAlertsTime]);

  // İlk load
  useEffect(() => {
    fetchLogs();
    fetchAlerts();
  }, [fetchLogs, fetchAlerts]);

  // auto-refresh (hər iki hissə)
  useEffect(() => {
    if (!refreshInterval) return;
    const id = setInterval(() => {
      fetchLogs();
      fetchAlerts();
    }, refreshInterval);
    return () => clearInterval(id);
  }, [refreshInterval, fetchLogs, fetchAlerts]);

  // stats (all logs)
  const totalLogs = logs.length;
  const totalHosts = new Set(logs.map((l) => l.host)).size;
  const totalSourcetypes = new Set(logs.map((l) => l.sourcetype)).size;

  const totalAlerts = alerts.length;

  // Həmişə görünməli olan sourcetype-lar (ransom da daxil)
  const builtInTypes = ["ransom"];

  const sourcetypeOptions = [
    "All",
    ...Array.from(new Set([...builtInTypes, ...logs.map((l) => l.sourcetype)])),
  ];

  const sourceOptions = [
    "All",
    ...Array.from(new Set(logs.map((l) => l.source))),
  ];

  // ⭐ LOG / ALERT-i AI-yə attach edən helper
// ⭐ LOG / ALERT-i AI-yə attach edən helper
const attachToAI = (entry, scope) => {
  if (!entry) return;

  let parsed = null;
  if (entry.raw) {
    try {
      parsed = JSON.parse(entry.raw);
    } catch (e) {
      parsed = null; // raw JSON deyilsə problem deyil
    }
  }

  // 1) AI kontekstinə log/alert-i yaz
  setAttachedLog({
    scope, // "log" və ya "alert"
    time: entry.time,
    host: entry.host,
    source: entry.source,
    sourcetype: entry.sourcetype,
    raw: entry.raw,
    parsed,
  });

  // 2) SOC AI panelini avtomatik aç
  const toggle = document.getElementById("sa-toggle");
  if (toggle) {
    toggle.checked = true;
  }
};


  return (
    <div className="logs-page">
      {/* ========== HERO ========== */}
      <div className="logs-hero">
        <div>
          <div className="logs-hero-badge">LIVE SPLUNK FEED</div>
          <h1 className="logs-hero-title">Splunk Logs</h1>
          <p className="logs-hero-subtitle">
            Monitor and analyze events collected during ransomware simulations
            and live activity in real time.
          </p>
        </div>

        <div className="logs-hero-metrics">
          <div className="metric-card">
            <span className="metric-label">Total Logs</span>
            <span className="metric-value">{totalLogs}</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Hosts</span>
            <span className="metric-value">{totalHosts}</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Sourcetypes</span>
            <span className="metric-value">{totalSourcetypes}</span>
          </div>
        </div>
      </div>

      {/* ========== TOOLBAR (ALL LOGS) ========== */}
      <div className="logs-toolbar">
        {/* Search */}
        <div className="logs-search-wrapper">
          <span className="logs-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by time, host, source, raw..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        {/* Filters (right side) */}
        <div className="logs-filters">
          {/* Sourcetype */}
          <div className="logs-filter">
            <label>Sourcetype</label>
            <select
              value={selectedSourcetype}
              onChange={(e) => setSelectedSourcetype(e.target.value)}
            >
              {sourcetypeOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Source */}
          <div className="logs-filter">
            <label>Source</label>
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
            >
              {sourceOptions.map((src) => (
                <option key={src} value={src}>
                  {src}
                </option>
              ))}
            </select>
          </div>

          {/* Time range (ALL LOGS) */}
          <div className="logs-filter">
            <label>Time range (All logs)</label>
            <div className="logs-filter-time">
              <div className="logs-filter-time-field">
                <span className="logs-filter-time-label">From</span>
                <div className="logs-datetime-wrapper">
                  <input
                    ref={fromInputRef}
                    type="datetime-local"
                    value={fromTime}
                    onChange={(e) => setFromTime(e.target.value)}
                    className="logs-datetime-input"
                  />
                  <button
                    type="button"
                    className="logs-datetime-icon"
                    onClick={openFromPicker}
                  >
                    📅
                  </button>
                </div>
              </div>
              <div className="logs-filter-time-separator">–</div>
              <div className="logs-filter-time-field">
                <span className="logs-filter-time-label">To</span>
                <div className="logs-datetime-wrapper">
                  <input
                    ref={toInputRef}
                    type="datetime-local"
                    value={toTime}
                    onChange={(e) => setToTime(e.target.value)}
                    className="logs-datetime-input"
                  />
                  <button
                    type="button"
                    className="logs-datetime-icon"
                    onClick={openToPicker}
                  >
                    📅
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Auto refresh */}
          <div className="logs-filter">
            <label>Auto refresh</label>
            <select
              className="logs-autorefresh-select"
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
            >
              <option value={0}>No auto-refresh</option>
              <option value={5000}>Every 5 seconds</option>
              <option value={10000}>Every 10 seconds</option>
              <option value={30000}>Every 30 seconds</option>
              <option value={60000}>Every 1 minute</option>
            </select>
          </div>

          {/* Manual refresh button */}
          <button
            className="logs-refresh-btn"
            onClick={() => {
              fetchLogs();
              fetchAlerts();
            }}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* ========== TABLE CARD: ALL LOGS ========== */}
      <div className="logs-content-card">
        <div className="logs-section-label">All logs</div>

        {/* Status */}
        <div className={`logs-status ${error ? "logs-status-error" : ""}`}>
          {error
            ? error
            : loading
            ? "Loading logs…"
            : `Showing ${totalLogs.toLocaleString()} event(s).`}
        </div>

        {/* Error varsa cədvəli göstərmirik */}
        {error ? (
          <div
            style={{
              padding: "20px",
              fontSize: "14px",
              color: "#fca5a5",
            }}
          >
            No data available due to backend error.
          </div>
        ) : (
          <div className="logs-table-wrapper logs-table-wrapper-main">
            <table className="logs-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Time</th>
                  <th>Host</th>
                  <th>Source</th>
                  <th>Sourcetype</th>
                  <th>Raw (Preview)</th>
                  <th>AI</th> {/* ⭐ yeni kolon */}
                </tr>
              </thead>
              <tbody>
                {logs.map((log, idx) => (
                  <tr key={log.id || idx}>
                    <td>{idx + 1}</td>

                    <td>
                      <span className="logs-time">
                        {log.time ? new Date(log.time).toLocaleString() : "-"}
                      </span>
                    </td>

                    <td>
                      <span className="chip chip-host">{log.host}</span>
                    </td>

                    <td>{log.source}</td>

                    <td>
                      <span className="chip chip-type">{log.sourcetype}</span>
                    </td>

                    <td>
                      {log.raw ? (
                        <button
                          type="button"
                          className="logs-raw-preview"
                          title="Click to view full log"
                          onClick={() => openRawModal(log.raw)}
                        >
                          {log.raw}
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="ai-ask-btn"
                        title="Attach this log to SOC AI assistant"
                        onClick={() => attachToAI(log, "log")}
                      >
                        Ask AI
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && logs.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      style={{ textAlign: "center", padding: "16px" }}
                    >
                      No logs found for the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========== TABLE CARD: ALERTS ========== */}
      <div className="logs-content-card" style={{ marginTop: 16 }}>
        <div className="logs-section-header">
          <div className="logs-section-label">Alerts</div>

          <div className="logs-alerts-time-range">
            <div className="logs-alerts-time-inputs">
              <div className="logs-filter-time-field">
                <span className="logs-filter-time-label">From</span>
                <div className="logs-datetime-wrapper">
                  <input
                    ref={fromAlertsRef}
                    type="datetime-local"
                    value={fromAlertsTime}
                    onChange={(e) => setFromAlertsTime(e.target.value)}
                    className="logs-datetime-input"
                  />
                  <button
                    type="button"
                    className="logs-datetime-icon"
                    onClick={openFromAlertsPicker}
                  >
                    📅
                  </button>
                </div>
              </div>
              <span className="logs-filter-time-separator">–</span>
              <div className="logs-filter-time-field">
                <span className="logs-filter-time-label">To</span>
                <div className="logs-datetime-wrapper">
                  <input
                    ref={toAlertsRef}
                    type="datetime-local"
                    value={toAlertsTime}
                    onChange={(e) => setToAlertsTime(e.target.value)}
                    className="logs-datetime-input"
                  />
                  <button
                    type="button"
                    className="logs-datetime-icon"
                    onClick={openToAlertsPicker}
                  >
                    📅
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`logs-status ${alertsError ? "logs-status-error" : ""}`}
        >
          {alertsError
            ? alertsError
            : alertsLoading
            ? "Loading alerts…"
            : `Showing ${totalAlerts.toLocaleString()} alert event(s).`}
        </div>

        {alertsError ? (
          <div
            style={{
              padding: "20px",
              fontSize: "14px",
              color: "#fca5a5",
            }}
          >
            No alert data available due to backend error.
          </div>
        ) : (
          <div className="logs-table-wrapper logs-table-wrapper-alerts">
            <table className="logs-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Time</th>
                  <th>Host</th>
                  <th>Source</th>
                  <th>Sourcetype</th>
                  <th>Alert (Raw)</th>
                  <th>AI</th> {/* ⭐ yeni kolon */}
                </tr>
              </thead>
              <tbody>
                {alerts.map((a, idx) => (
                  <tr key={a.id || idx}>
                    <td>{idx + 1}</td>
                    <td>
                      <span className="logs-time">
                        {a.time ? new Date(a.time).toLocaleString() : "-"}
                      </span>
                    </td>
                    <td>
                      <span className="chip chip-host">{a.host}</span>
                    </td>
                    <td>{a.source}</td>
                    <td>
                      <span className="chip chip-type">{a.sourcetype}</span>
                    </td>
                    <td>
                      {a.raw ? (
                        <button
                          type="button"
                          className="logs-raw-preview"
                          title="Click to view full alert"
                          onClick={() => openRawModal(a.raw)}
                        >
                          {a.raw}
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="ai-ask-btn"
                        title="Attach this alert to SOC AI assistant"
                        onClick={() => attachToAI(a, "alert")}
                      >
                        Ask AI
                      </button>
                    </td>
                  </tr>
                ))}

                {!alertsLoading && alerts.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      style={{ textAlign: "center", padding: "16px" }}
                    >
                      No alerts have been triggered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RAW MODAL */}
      {isRawModalOpen && (
        <div className="logs-modal-backdrop" onClick={closeRawModal}>
          <div className="logs-modal" onClick={(e) => e.stopPropagation()}>
            <div className="logs-modal-header">
              <h3>Log raw data</h3>
              <button
                type="button"
                className="logs-modal-close"
                onClick={closeRawModal}
              >
                ×
              </button>
            </div>
            <div className="logs-modal-body">
              <pre>{selectedRaw}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
