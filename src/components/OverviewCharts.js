import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import "../style/dashboard.css";

// Backend URL
const API_BASE = "http://192.168.30.85:5000";

// --- helpers ---
const ipRegex = /\b(\d{1,3}(?:\.\d{1,3}){3})\b/g;

function safeJsonParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

function extractDestIp(raw) {
  if (!raw) return null;
  const s = String(raw).trim();

  // 1) JSON log ola bilər
  if (s.startsWith("{") && s.endsWith("}")) {
    const obj = safeJsonParse(s);
    if (obj) {
      return (
        obj?.data_win_eventdata_destinationIp ||
        obj?.destination_ip ||
        obj?.dest_ip ||
        obj?.dst_ip ||
        obj?.DestinationIp ||
        obj?.destIp ||
        null
      );
    }
  }

  // 2) Plain text içində "DestinationIp=..." kimi
  const m1 = s.match(/destination(ip)?\s*[:=]\s*([0-9.]+)/i);
  if (m1?.[2]) return m1[2];

  // 3) Ümumi IP-lərdən birincisi
  const ips = s.match(ipRegex);
  return ips?.[0] || null;
}

function hourBucketKey(dateObj) {
  const d = dateObj;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:00`;
}

const OverviewCharts = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API_BASE}/api/logs`);
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        setLogs(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("[Charts] Failed to load logs:", e);
        setError("Failed to load log data for charts.");
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  // --- Aggregations ---

  // 1) Events by sourcetype
  const eventsBySourcetype = useMemo(() => {
    const counts = {};
    logs.forEach((log) => {
      const key = log.sourcetype || "Unknown";
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts).map(([sourcetype, count]) => ({
      sourcetype,
      count,
    }));
  }, [logs]);

  // 2) Event volume over time (hour buckets)
  const eventsOverTime = useMemo(() => {
    const buckets = {};
    logs.forEach((log) => {
      if (!log.time) return;
      const d = new Date(log.time);
      if (Number.isNaN(d.getTime())) return;

      const key = hourBucketKey(d);
      buckets[key] = (buckets[key] || 0) + 1;
    });

    return Object.entries(buckets)
      .map(([time, count]) => ({ time, count }))
      .sort((a, b) => (a.time > b.time ? 1 : -1));
  }, [logs]);

  // ✅ Radial KPI (Event Volume üçün)
  const volumeKpi = useMemo(() => {
    if (!eventsOverTime.length) return null;

    const counts = eventsOverTime.map((x) => Number(x.count || 0));
    const total = counts.reduce((a, b) => a + b, 0);
    const peak = Math.max(...counts);
    const last = counts[counts.length - 1] || 0;

    // current / peak (0..1)
    const ratio = peak > 0 ? last / peak : 0;

    return { total, peak, last, ratio };
  }, [eventsOverTime]);

  // 3) Talos Threat Intel - Top destination IPs (table)
  const topDestIps = useMemo(() => {
    const counts = {};
    logs.forEach((l) => {
      const ip = extractDestIp(l.raw);
      if (!ip) return;
      counts[ip] = (counts[ip] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([ip, count]) => ({ ip, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [logs]);

  // 4) Network Conns Histogram - top host-lara görə stacked area
  const topHosts = useMemo(() => {
    const c = {};
    logs.forEach((l) => {
      const h = l.host || "unknown";
      c[h] = (c[h] || 0) + 1;
    });

    return Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([host]) => host);
  }, [logs]);

  const networkHistogram = useMemo(() => {
    const bucket = {};
    logs.forEach((l) => {
      if (!l.time) return;
      const d = new Date(l.time);
      if (Number.isNaN(d.getTime())) return;

      const key = hourBucketKey(d);
      const host = l.host || "unknown";

      if (!bucket[key]) bucket[key] = { time: key };
      bucket[key][host] = (bucket[key][host] || 0) + 1;
    });

    return Object.values(bucket).sort((a, b) => (a.time > b.time ? 1 : -1));
  }, [logs]);

  return (
    <div className="charts-section">
      <p className="charts-subtitle">
        These widgets are built from live Splunk logs and provide an AI-friendly
        overview for anomaly detection and ransomware activity.
      </p>

      {loading && <div className="charts-status">Loading charts…</div>}
      {error && <div className="charts-status charts-status-error">{error}</div>}

      {!loading && !error && (
        <div className="charts-grid">
          {/* (A) Talos Threat Intel table */}
          <div className="chart-card">
            <div className="chart-title">Talos Threat Intel (Top Destination IPs)</div>

            {topDestIps.length === 0 ? (
              <div className="charts-status">No destination IP data found.</div>
            ) : (
              <div className="mini-table">
                <div className="mini-table-head">
                  <span>destinationIp</span>
                  <span>count</span>
                </div>

                {topDestIps.map((r) => (
                  <div className="mini-table-row" key={r.ip}>
                    <span className="mono">{r.ip}</span>
                    <span className="pill">{r.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* (B) Network Conns Histogram */}
          <div className="chart-card">
            <div className="chart-title">Network Conns – Histogram (by host)</div>

            {networkHistogram.length === 0 ? (
              <div className="charts-status">No time-based events available.</div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart
                  data={networkHistogram}
                  margin={{ top: 10, right: 10, left: -10, bottom: 20 }}
                >
                  <CartesianGrid stroke="#1f2937" vertical={false} />
                  <XAxis
                    dataKey="time"
                    minTickGap={30}
                    tick={{ fill: "#9ca3af", fontSize: 10 }}
                    axisLine={{ stroke: "#374151" }}
                    tickLine={{ stroke: "#374151" }}
                  />
                  <YAxis
                    tick={{ fill: "#9ca3af", fontSize: 10 }}
                    axisLine={{ stroke: "#374151" }}
                    tickLine={{ stroke: "#374151" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#020617",
                      border: "1px solid #4b5563",
                      borderRadius: 8,
                      color: "#e5e7eb",
                      fontSize: 12,
                    }}
                  />
                  {topHosts.map((h) => (
                    <Area
                      key={h}
                      type="monotone"
                      dataKey={h}
                      stackId="1"
                      stroke="#22d3ee"
                      fill="#22d3ee"
                      fillOpacity={0.14}
                      strokeWidth={1.5}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            )}

            <div className="chart-footnote">
              Showing top {topHosts.length || 0} hosts by event volume.
            </div>
          </div>

          {/* (C) Events by sourcetype */}
          <div className="chart-card">
            <div className="chart-title">Events by sourcetype</div>

            {eventsBySourcetype.length === 0 ? (
              <div className="charts-status">No events available to display.</div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={eventsBySourcetype}
                  margin={{ top: 10, right: 10, left: -20, bottom: 40 }}
                >
                  <CartesianGrid stroke="#1f2937" vertical={false} />
                  <XAxis
                    dataKey="sourcetype"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    height={50}
                    tick={{ fill: "#9ca3af", fontSize: 10 }}
                    axisLine={{ stroke: "#374151" }}
                    tickLine={{ stroke: "#374151" }}
                  />
                  <YAxis
                    tick={{ fill: "#9ca3af", fontSize: 10 }}
                    axisLine={{ stroke: "#374151" }}
                    tickLine={{ stroke: "#374151" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#020617",
                      border: "1px solid #4b5563",
                      borderRadius: 8,
                      color: "#e5e7eb",
                      fontSize: 12,
                    }}
                  />
                  <Bar
                    dataKey="count"
                    stroke="#a855f7"
                    fill="#8b5cf6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* (D) Event Volume – RADIAL (right bottom) */}
          <div className="chart-card chart-card-radial">
            <div className="chart-title">Event Volume – Radial</div>

            {!volumeKpi ? (
              <div className="charts-status">No events available to display.</div>
            ) : (
              <div className="radial-wrap">
                <div
                  className="radial-ring"
                  style={{ ["--p"]: `${Math.round(volumeKpi.ratio * 100)}` }}
                >
                  <div className="radial-inner">
                    <div className="radial-value">
                      {Math.round(volumeKpi.ratio * 100)}%
                    </div>
                    <div className="radial-sub">Current vs Peak</div>
                  </div>
                </div>

                <div className="radial-stats">
                  <div className="rs-row">
                    <span>Total</span>
                    <span className="mono">{volumeKpi.total}</span>
                  </div>
                  <div className="rs-row">
                    <span>Peak</span>
                    <span className="mono">{volumeKpi.peak}</span>
                  </div>
                  <div className="rs-row">
                    <span>Latest</span>
                    <span className="mono">{volumeKpi.last}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewCharts;
