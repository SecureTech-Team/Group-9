import React, { useEffect, useState, useMemo } from "react";
import "../style/logs.css";

const statusClass = (status) => {
  switch (status) {
    case "Under Attack":
      return "log-status-badge attack";
    case "Suspicious":
      return "log-status-badge suspicious";
    case "Running":
      return "log-status-badge running";
    default:
      return "log-status-badge";
  }
};

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [logContent, setLogContent] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);
  const [error, setError] = useState(null);

  // index.json-u oxu
  useEffect(() => {
    const fetchLogsIndex = async () => {
      try {
        setLoadingList(true);
        const res = await fetch("/logs/index.json?_=" + Date.now());
        if (!res.ok) throw new Error("Unable to load logs index");
        const data = await res.json();
        setLogs(data);
        if (data.length > 0) setSelectedLog(data[0]);
      } catch (err) {
        console.error(err);
        setError("Log index load olunmadı");
      } finally {
        setLoadingList(false);
      }
    };

    fetchLogsIndex();
  }, []);

  // seçilmiş log-un .txt faylını oxu
  useEffect(() => {
    const fetchContent = async () => {
      if (!selectedLog) return;
      try {
        setLoadingContent(true);
        setLogContent("");
        const res = await fetch(`/logs/${selectedLog.file}?_=` + Date.now());
        if (!res.ok) throw new Error("Unable to load log file");
        const text = await res.text();
        setLogContent(text);
      } catch (err) {
        console.error(err);
        setLogContent("Log məzmunu oxunmadı");
      } finally {
        setLoadingContent(false);
      }
    };

    fetchContent();
  }, [selectedLog]);

  // sadə statistika kartları üçün
  const stats = useMemo(() => {
    const total = logs.length;
    const underAttack = logs.filter((l) => l.status === "Under Attack").length;
    const running = logs.filter((l) => l.status === "Running").length;
    const suspicious = logs.filter((l) => l.status === "Suspicious").length;
    return { total, underAttack, running, suspicious };
  }, [logs]);

  return (
    <div className="logs-page">
      {/* Başlıq + düymə */}
      <div className="logs-header-row">
        <div>
          <h1 className="logs-title">Incident Logs</h1>
          <p className="logs-subtitle">
            Hər refresh-də <code>public/logs</code> qovluğundakı .txt loglar oxunur.
          </p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="logs-refresh-btn"
        >
          Refresh Logs
        </button>
      </div>

      {/* Üst statistik kartlar */}
      <div className="logs-stats-grid">
        <div className="logs-stat-card">
          <div className="logs-stat-label">Total Logs</div>
          <div className="logs-stat-value">{stats.total}</div>
        </div>
        <div className="logs-stat-card">
          <div className="logs-stat-label">Under Attack</div>
          <div className="logs-stat-value">{stats.underAttack}</div>
        </div>
        <div className="logs-stat-card">
          <div className="logs-stat-label">Running</div>
          <div className="logs-stat-value">{stats.running}</div>
        </div>
        <div className="logs-stat-card">
          <div className="logs-stat-label">Suspicious</div>
          <div className="logs-stat-value">{stats.suspicious}</div>
        </div>
      </div>

      {/* Solda – log listi, Sağda – content */}
      <div className="logs-layout">
        <div className="logs-left-column">
          <h2 className="logs-section-title">Available Logs</h2>

          {error && <div className="logs-error">{error}</div>}
          {loadingList && (
            <div className="logs-loading">Log siyahısı yüklənir...</div>
          )}

          {!loadingList && logs.length === 0 && (
            <div className="logs-empty">
              Heç bir log tapılmadı. <br />
              <code>public/logs</code> qovluğuna .txt və <code>index.json</code>{" "}
              əlavə et.
            </div>
          )}

          <div className="logs-list-card">
            {logs.map((log) => (
              <button
                key={log.id}
                onClick={() => setSelectedLog(log)}
                className={
                  "logs-list-item " +
                  (selectedLog && selectedLog.id === log.id
                    ? "selected"
                    : "")
                }
              >
                <div className="logs-list-top">
                  <span className="logs-filename">{log.file}</span>
                  <span className={statusClass(log.status)}>{log.status}</span>
                </div>
                <div className="logs-list-meta">
                  <div>
                    <span className="meta-label">IP:</span>{" "}
                    {log.endpointIp}
                  </div>
                  <div>
                    <span className="meta-label">Host:</span>{" "}
                    {log.hostname}
                  </div>
                  <div>
                    <span className="meta-label">OS:</span> {log.os}
                  </div>
                  <div className="meta-timestamp">{log.timestamp}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Log məzmunu */}
        <div className="logs-content-card">
          <div className="logs-content-header">
            <div>
              <h2 className="logs-content-title">
                {selectedLog ? selectedLog.file : "Log seçilməyib"}
              </h2>
              {selectedLog && (
                <p className="logs-content-sub">
                  {selectedLog.endpointIp} · {selectedLog.hostname} ·{" "}
                  {selectedLog.os} · {selectedLog.status}
                </p>
              )}
            </div>
          </div>

          <div className="logs-content-body">
            {loadingContent ? (
              <pre className="logs-content-text logs-loading">
                Log yüklənir...
              </pre>
            ) : (
              <pre className="logs-content-text">
                {logContent || "Məzmun yoxdur."}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Logs;
