import React from "react";
import "../style/dashboard.css";

const EndpointTable = ({ endpoints }) => {
  const getStatusClass = (status) => {
    switch (status) {
      case "Running":
        return "status-badge running";
      case "Under Attack":
        return "status-badge attack";
      case "Suspicious":
        return "status-badge suspicious";
      default:
        return "status-badge";
    }
  };

  return (
    <div className="endpoint-card">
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
              <td className="mono">{ep.ip}</td>
              <td>{ep.hostname}</td>
              <td>{ep.os}</td>
              <td>
                <span className={getStatusClass(ep.status)}>{ep.status}</span>
              </td>
              <td className="mono small">{ep.agent}</td>
              <td className="small muted">{ep.lastSeen}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EndpointTable;
