// src/components/OverviewCharts.js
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
const API_BASE = "http://192.168.110.178:5000";

const OverviewCharts = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const now = new Date();
        const from = new Date(now.getTime() - 24 * 60 * 60 * 1000); // last 24h

        const params = new URLSearchParams();
        params.append("from", from.toISOString());
        params.append("to", now.toISOString());

        const res = await fetch(`${API_BASE}/api/logs?${params.toString()}`);
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        setLogs(data);
      } catch (e) {
        console.error(e);
        setError("Failed to load log data for charts.");
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  // --- Aggregations ---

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

  const eventsOverTime = useMemo(() => {
    const buckets = {};
    logs.forEach((log) => {
      if (!log.time) return;
      const d = new Date(log.time);
      if (Number.isNaN(d.getTime())) return;

      // Group by hour
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")} ${String(
        d.getHours()
      ).padStart(2, "0")}:00`;

      buckets[key] = (buckets[key] || 0) + 1;
    });

    return Object.entries(buckets)
      .map(([time, count]) => ({ time, count }))
      .sort((a, b) => (a.time > b.time ? 1 : -1));
  }, [logs]);

  return (
    <div className="charts-section">
      {/* <div className="section-title">AI-ready SIEM view</div> */}
      <p className="charts-subtitle">
        These charts are built from live Splunk logs (last 24 hours) and provide
        an AI-friendly overview for anomaly detection and ransomware activity.
      </p>

      {loading && <div className="charts-status">Loading charts…</div>}
      {error && (
        <div className="charts-status charts-status-error">{error}</div>
      )}

      {!loading && !error && (
        <div className="charts-grid">
          {/* Events by sourcetype */}
          <div className="chart-card">
            <div className="chart-title">Events by sourcetype (last 24h)</div>
            {eventsBySourcetype.length === 0 ? (
              <div className="charts-status">
                No events in the selected range.
              </div>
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

          {/* Events over time */}
          <div className="chart-card">
            <div className="chart-title">Event volume over time (last 24h)</div>
            {eventsOverTime.length === 0 ? (
              <div className="charts-status">
                No events in the selected range.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart
                  data={eventsOverTime}
                  margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                >
                  <defs>
                    <linearGradient
                      id="volumeFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#22d3ee"
                        stopOpacity={0.7}
                      />
                      <stop
                        offset="95%"
                        stopColor="#22d3ee"
                        stopOpacity={0.05}
                      />
                    </linearGradient>
                  </defs>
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
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#22d3ee"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#volumeFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewCharts;
