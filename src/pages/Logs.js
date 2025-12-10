// src/pages/Logs.js

import React, { useEffect, useState, useCallback, useRef } from "react";
import "../style/logs.css";

// backend URL (özündə necədirsə onu yaz)
const API_BASE = "http://192.168.30.85:5000";

export default function Logs() {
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

  const openRawModal = (raw) => {
    if (!raw) return;
    setSelectedRaw(raw);
    setIsRawModalOpen(true);
  };

  const closeRawModal = () => {
    setIsRawModalOpen(false);
    setSelectedRaw("");
  };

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
      // error olanda köhnə datanı da təmizləyək
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [searchText, selectedSourcetype, selectedSource, fromTime, toTime]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // auto-refresh (Wazuh / Splunk style)
  useEffect(() => {
    if (!refreshInterval) return;
    const id = setInterval(fetchLogs, refreshInterval);
    return () => clearInterval(id);
  }, [refreshInterval, fetchLogs]);

  // stats
  const totalLogs = logs.length;
  const totalHosts = new Set(logs.map((l) => l.host)).size;
  const totalSourcetypes = new Set(logs.map((l) => l.sourcetype)).size;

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

      {/* ========== TOOLBAR ========== */}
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

          {/* Time range (FROM / TO) */}
          <div className="logs-filter">
            <label></label>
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
          <button className="logs-refresh-btn" onClick={fetchLogs}>
            Refresh
          </button>
        </div>
      </div>

      {/* ========== TABLE CARD ========== */}
      <div className="logs-content-card">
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
          <div className="logs-table-wrapper">
            <table className="logs-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Time</th>
                  <th>Host</th>
                  <th>Source</th>
                  <th>Sourcetype</th>
                  <th>Raw (Preview)</th>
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
                  </tr>
                ))}

                {!loading && logs.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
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
