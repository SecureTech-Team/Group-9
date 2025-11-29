// src/pages/Logs.js

import React, { useEffect, useState, useCallback } from "react";
import "../style/logs.css";

// backend URL (özündə necədirsə onu yaz)
const API_BASE = "http://192.168.110.178:5000";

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

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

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

  // ====== BURDA DƏYİŞİKLİK VAR ======
  // Həmişə görünməli olan sourcetype-lar (ransom da daxil)
  const builtInTypes = ["ransom"];

  const sourcetypeOptions = [
    "All",
    ...Array.from(
      new Set([...builtInTypes, ...logs.map((l) => l.sourcetype)])
    ),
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
            <label>Time range</label>
            <div className="logs-filter-time">
              <input
                type="datetime-local"
                value={fromTime}
                onChange={(e) => setFromTime(e.target.value)}
              />
              <span style={{ color: "#9ca3af", fontSize: 12 }}>–</span>
              <input
                type="datetime-local"
                value={toTime}
                onChange={(e) => setToTime(e.target.value)}
              />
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
        <div className={`logs-status ${error ? "logs-status-error" : ""}`}>
          {error
            ? error
            : loading
            ? "Loading logs…"
            : `Showing ${totalLogs.toLocaleString()} event(s).`}
        </div>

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
                      <span className="logs-raw-preview" title={log.raw}>
                        {log.raw}
                      </span>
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
      </div>
    </div>
  );
}
