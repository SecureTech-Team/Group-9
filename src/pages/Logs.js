// src/pages/Logs.js
import React, { useEffect, useState, useMemo } from "react";
import "../style/logs.css";

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [sourcetypeFilter, setSourcetypeFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch("http://192.168.110.178:5000/api/logs");
        if (!res.ok) {
          throw new Error("Backenddən cavab gəlmədi: " + res.status);
        }

        const data = await res.json();
        setLogs(data || []);
      } catch (err) {
        console.error("LOG FETCH ERROR:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  // ===== Unikal sourcetype-lar =====
  const uniqueSourcetypes = useMemo(() => {
    const vals = Array.from(
      new Set(logs.map((l) => l.sourcetype).filter(Boolean))
    );
    vals.sort((a, b) => a.localeCompare(b)); // A-dan Z-yə
    return ["ALL", ...vals];
  }, [logs]);

  // ===== Unikal source-lar =====
  const uniqueSources = useMemo(() => {
    const vals = Array.from(
      new Set(logs.map((l) => l.source).filter(Boolean))
    );
    vals.sort((a, b) => a.localeCompare(b));
    return ["ALL", ...vals];
  }, [logs]);

  // ===== Filterlənmiş loglar =====
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (sourcetypeFilter !== "ALL" && log.sourcetype !== sourcetypeFilter) {
        return false;
      }
      if (sourceFilter !== "ALL" && log.source !== sourceFilter) {
        return false;
      }

      if (!search.trim()) return true;

      const haystack = [
        log._time,
        log.host,
        log.source,
        log.sourcetype,
        log._raw,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(search.toLowerCase());
    });
  }, [logs, search, sourcetypeFilter, sourceFilter]);

  // Raw preview helper
  const formatRawPreview = (log) => {
    try {
      const parsed = JSON.parse(log._raw);

      if (parsed.EventID || parsed.EventCode) {
        return `Event ${parsed.EventID || parsed.EventCode} • ${
          parsed.LogName || parsed.channel || ""
        }`;
      }

      if (parsed.event_type || parsed.src_path) {
        return `${parsed.event_type || ""} • ${parsed.src_path || ""}`;
      }

      return JSON.stringify(parsed).slice(0, 120) + "...";
    } catch {
      return (log._raw || "").slice(0, 120) + "...";
    }
  };

  const totalHosts = useMemo(
    () => new Set(logs.map((l) => l.host).filter(Boolean)).size,
    [logs]
  );

  return (
    <div className="logs-page">
      {/* Header banner */}
      <div className="logs-hero">
        <div>
          <div className="logs-hero-badge">Live Splunk Feed</div>
          <h1 className="logs-hero-title">Splunk Logs</h1>
          <p className="logs-hero-subtitle">
            Ransomware emulyasiyası zamanı toplanan event-ləri real zamanlı
            izləyin, filtrləyin və analiz edin.
          </p>
        </div>
        <div className="logs-hero-metrics">
          <div className="metric-card">
            <span className="metric-label">Total logs</span>
            <span className="metric-value">{logs.length}</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Hosts</span>
            <span className="metric-value">{totalHosts}</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Sourcetypes</span>
            <span className="metric-value">
              {uniqueSourcetypes.length - 1}
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="logs-toolbar">
        <div className="logs-search-wrapper">
          <span className="logs-search-icon">🔎</span>
          <input
            type="text"
            placeholder="Search time, host, source, raw..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="logs-filters">
          <div className="logs-filter">
            <label>Sourcetype</label>
            <select
              value={sourcetypeFilter}
              onChange={(e) => setSourcetypeFilter(e.target.value)}
            >
              {uniqueSourcetypes.map((st) => (
                <option key={st} value={st}>
                  {st === "ALL" ? "All" : st}
                </option>
              ))}
            </select>
          </div>

          <div className="logs-filter">
            <label>Source</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
            >
              {uniqueSources.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All" : s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="logs-content-card">
        {loading && <p className="logs-status">Yüklənir...</p>}

        {error && (
          <p className="logs-status logs-status-error">Xəta: {error}</p>
        )}

        {!loading && !error && filteredLogs.length === 0 && (
          <p className="logs-status">Heç bir log tapılmadı.</p>
        )}

        {!loading && !error && filteredLogs.length > 0 && (
          <div className="logs-table-wrapper">
            <table className="logs-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Time</th>
                  <th>Host</th>
                  <th>Source</th>
                  <th>Sourcetype</th>
                  <th>Raw (preview)</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>
                      <span className="logs-time">{log._time}</span>
                    </td>
                    <td>
                      <span className="chip chip-host">{log.host}</span>
                    </td>
                    <td>{log.source}</td>
                    <td>
                      <span className="chip chip-type">
                        {log.sourcetype || "—"}
                      </span>
                    </td>
                    <td>
                      <span className="logs-raw-preview">
                        {formatRawPreview(log)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Logs;
