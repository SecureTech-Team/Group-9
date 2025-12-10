import React, { useEffect, useState } from "react";
import "../style/dashboard.css";

const API_BASE = "http://192.168.30.85:5000";

const formatBakuTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("az-Latn-AZ", {
    timeZone: "Asia/Baku",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const EndpointTable = () => {
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // showLoading = yalnız ilk dəfə true olsun
  const fetchEndpoints = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      const res = await fetch(`${API_BASE}/api/endpoints`);
      const data = await res.json();
      setEndpoints(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load endpoints");
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    // ilk load – Loading göstər
    fetchEndpoints(true);

    // sonra hər 10 saniyədən bir səssiz yenilə (Loading yox)
    const interval = setInterval(() => fetchEndpoints(false), 10000);
    return () => clearInterval(interval);
  }, []);

  const getStatusClass = (status) => {
    switch (status) {
      case "Running":
        return "status-badge running";
      case "Under Attack":
        return "status-badge attack";
      case "Offline":
        return "status-badge offline";
      default:
        return "status-badge";
    }
  };

  return (
    <div className="endpoint-card">
      <h3 className="section-title">Recent Activity</h3>

      {/* Loading yalnız ilk dəfə və data boş olanda görünsün */}
      {loading && endpoints.length === 0 && <p>Loading...</p>}
      {error && <p className="error-text">{error}</p>}

      <table className="endpoint-table">
        <thead>
          <tr>
            <th>IP</th>
            <th>Hostname</th>
            <th>OS</th>
            <th>Status</th>
            <th>Agent</th>
            <th>Last Seen</th>
          </tr>
        </thead>
        <tbody>
          {endpoints.map((ep, idx) => (
            <tr key={idx}>
              <td>{ep.ip}</td>
              <td>{ep.hostname}</td>
              <td>{ep.os}</td>
              <td>
                <span className={getStatusClass(ep.status)}>{ep.status}</span>
              </td>
              <td>{ep.agent}</td>
              <td className="small-text">{formatBakuTime(ep.lastSeen)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EndpointTable;
