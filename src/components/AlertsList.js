import React from "react";
import "../style/dashboard.css";

const AlertsList = ({ alerts }) => {
  return (
    <div className="alerts-card">
      <div className="alerts-header">
        <h3>Recent Alerts</h3>
        <span className="alerts-count">{alerts.length} events</span>
      </div>

      <div className="alerts-list">
        {alerts.map((alert, idx) => (
          <div key={idx} className="alert-item">
            <div className="alert-main">
              <span className={`severity-pill ${alert.severity.toLowerCase()}`}>
                {alert.severity}
              </span>
              <span className="alert-title">{alert.title}</span>
            </div>
            <div className="alert-meta">
              <span className="meta-ip">{alert.ip}</span>
              <span className="meta-host">{alert.hostname}</span>
              <span className="meta-time">{alert.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertsList;
