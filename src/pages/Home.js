// src/pages/Home.js
import React, { useEffect, useMemo, useState, useCallback } from "react";
import DashboardCards from "../components/DashboardCards";
import EndpointTable from "../components/EndpointTable";
import OverviewCharts from "../components/OverviewCharts";
import "../style/dashboard.css";

const API_BASE = "http://192.168.30.85:5000";

// severity normalize
function normalizeSeverity(a) {
  const raw =
    a?.severity ??
    a?.level ??
    a?.risk ??
    a?.priority ??
    a?.alert?.severity ??
    a?.rule?.severity ??
    a?.data?.severity;

  if (typeof raw === "number") {
    if (raw >= 5) return "Critical";
    if (raw === 4) return "High";
    if (raw === 3) return "Medium";
    return "Low";
  }

  const s = String(raw || "").trim().toLowerCase();
  if (s.includes("crit")) return "Critical";
  if (s.includes("high")) return "High";
  if (s.includes("med")) return "Medium";
  if (s.includes("low")) return "Low";
  return "Low";
}

function safeTimeMs(a) {
  const t =
    a?.time ?? a?._time ?? a?.timestamp ?? a?.event_time ?? a?.created_at;
  const d = t ? new Date(t) : null;
  return d && !Number.isNaN(d.getTime()) ? d.getTime() : 0;
}

function pickTitle(a) {
  // Splunk savedsearch-lərdə çox vaxt raw içində message/title olur
  return (
    a?.title ??
    a?.message ??
    a?.name ??
    a?.rule_name ??
    a?.alert_name ??
    "Alert"
  );
}

function mapAlertForUI(a) {
  const time =
    a?.time ?? a?._time ?? a?.timestamp ?? a?.event_time ?? a?.created_at ?? "-";

  return {
    id: a?.id ?? `${safeTimeMs(a)}-${a?.host || "host"}-${Math.random()}`,
    severity: normalizeSeverity(a),
    title: pickTitle(a),
    hostname: a?.hostname ?? a?.host ?? a?.computer_name ?? "-",
    ip: a?.ip ?? a?.src_ip ?? a?.dest_ip ?? a?.host_ip ?? "-",
    time,
    raw: a?.raw ?? a?._raw ?? a?.event ?? null,
    original: a,
  };
}

export default function Home() {
  const [endpoints, setEndpoints] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [err, setErr] = useState("");

  // click -> modal
  const [selectedAlert, setSelectedAlert] = useState(null);

  const fetchHomeData = useCallback(async () => {
    try {
      setErr("");

      const [epRes, alRes] = await Promise.all([
        fetch(`${API_BASE}/api/endpoints`),
        fetch(`${API_BASE}/api/alerts`),
      ]);

      if (!epRes.ok) throw new Error(`endpoints api failed: ${epRes.status}`);
      if (!alRes.ok) throw new Error(`alerts api failed: ${alRes.status}`);

      const endpointsJson = await epRes.json();
      const alertsJson = await alRes.json();

      setEndpoints(Array.isArray(endpointsJson) ? endpointsJson : []);
      setAlerts(Array.isArray(alertsJson) ? alertsJson : []);
    } catch (e) {
      console.error(e);
      setErr(e.message || "Failed to load home data");
      setEndpoints([]);
      setAlerts([]);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
    const id = setInterval(fetchHomeData, 10000);
    return () => clearInterval(id);
  }, [fetchHomeData]);

  const endpointsUI = useMemo(() => {
    return (Array.isArray(endpoints) ? endpoints : []).map((e) => ({
      ip: e?.ip ?? "-",
      hostname: e?.hostname ?? e?.host ?? "-",
      os: e?.os ?? "-",
      status: e?.status ?? e?.state ?? "-",
      agent: e?.agent ?? "-",
      lastSeen: e?.lastSeen ?? e?.last_seen ?? e?.time ?? e?._time ?? "-",
    }));
  }, [endpoints]);

  const alertsUI = useMemo(() => alerts.map(mapAlertForUI), [alerts]);

  // default: High+Critical, əgər yoxdursa fallback son 6
  const recentAlerts = useMemo(() => {
    const sorted = [...alertsUI].sort((a, b) => safeTimeMs(b) - safeTimeMs(a));
    const hi = sorted.filter(
      (a) => a.severity === "Critical" || a.severity === "High"
    );
    return (hi.length ? hi : sorted).slice(0, 6);
  }, [alertsUI]);

  const renderRaw = (a) => {
    const raw = a?.raw;
    if (!raw) return JSON.stringify(a?.original ?? a, null, 2);

    if (typeof raw === "string") {
      // string JSON ola bilər
      try {
        const parsed = JSON.parse(raw);
        return JSON.stringify(parsed, null, 2);
      } catch {
        return raw;
      }
    }

    // object
    return JSON.stringify(raw, null, 2);
  };

  return (
    <div>
      <DashboardCards />
      <OverviewCharts />

      <div className="section-title">Recent Activity</div>

      {err && (
        <div style={{ padding: 12, color: "#fca5a5", fontSize: 13 }}>
          {err}
        </div>
      )}

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <EndpointTable endpoints={endpointsUI} />
        </div>

        {/* ✅ Recent Alerts – custom (SOC look + click modal) */}
        <div className="dashboard-side">
          <div className="ra-card">
            <div className="ra-head">
              <div className="ra-title">Recent Alerts</div>
              <div className="ra-count">{recentAlerts.length} events</div>
            </div>

            <div className="ra-list">
              {recentAlerts.length === 0 ? (
                <div className="ra-empty">No alerts yet.</div>
              ) : (
                recentAlerts.map((a) => (
                  <button
                    key={a.id}
                    className="ra-item"
                    onClick={() => setSelectedAlert(a)}
                    title="Click to view raw/details"
                    type="button"
                  >
                    <div className="ra-item-top">
                      <span
                        className={`ra-sev ra-sev-${a.severity.toLowerCase()}`}
                      >
                        {a.severity}
                      </span>
                      <span className="ra-item-title">{a.title}</span>
                    </div>

                    <div className="ra-item-meta">
                      <span className="ra-meta-host">
                        {a.hostname} · {a.ip}
                      </span>
                      <span className="ra-meta-time">
                        {a.time ? new Date(a.time).toLocaleString() : "-"}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Modal (raw/details) */}
      {selectedAlert && (
        <div className="ra-modal-backdrop" onClick={() => setSelectedAlert(null)}>
          <div className="ra-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ra-modal-head">
              <div className="ra-modal-title">
                {selectedAlert.severity} · {selectedAlert.title}
              </div>
              <button
                className="ra-modal-close"
                type="button"
                onClick={() => setSelectedAlert(null)}
              >
                ×
              </button>
            </div>

            <div className="ra-modal-sub">
              {selectedAlert.hostname} · {selectedAlert.ip} ·{" "}
              {selectedAlert.time ? new Date(selectedAlert.time).toLocaleString() : "-"}
            </div>

            <pre className="ra-modal-pre">{renderRaw(selectedAlert)}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
