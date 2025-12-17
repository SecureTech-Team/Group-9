import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../style/reportDetail.css";

/**
 * IMPORTANT:
 * Backend 5000-dədir, frontend 3000-də
 * Proxy olmadığı üçün API_BASE MÜTLƏQDİR
 */
const API_BASE = "http://localhost:5000";

export default function ReportDetail() {
  const { id } = useParams();
  const nav = useNavigate();

  const [report, setReport] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  // =============================
  // LOAD REPORT
  // =============================
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setErr("");

        const res = await fetch(`${API_BASE}/api/reports/${id}`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) setReport(data);
          return;
        }

        // Backend report tapılmadısa, localStorage fallback (frontend-only demo)
        const local = localStorage.getItem(`report:${id}`);
        if (local) {
          const saved = JSON.parse(local);

          const severities = saved.severities || [];
          const sevSet = new Set(severities);

          const bdCritical = sevSet.has("Critical")
            ? saved.data?.criticalCount || 0
            : 0;
          const bdHigh = sevSet.has("High") ? saved.data?.highCount || 0 : 0;
          const bdMedium = sevSet.has("Medium")
            ? saved.data?.mediumCount || 0
            : 0;
          const bdLow = sevSet.has("Low") ? saved.data?.lowCount || 0 : 0;

          // Random tarix aralığı üçün helper
          const fromDate = new Date(saved.from || saved.generatedAt);
          const toDate = new Date(saved.to || saved.generatedAt);
          const span = Math.max(1, toDate.getTime() - fromDate.getTime());
          const randTime = () =>
            new Date(fromDate.getTime() + Math.random() * span).toISOString();

          const incidents = [];
          let idx = 1;
          const pushIncidents = (sev, count) => {
            for (let i = 0; i < count; i += 1) {
              incidents.push({
                id: `INC-${1000 + idx}`,
                time: randTime(),
                severity: sev,
                endpoint: `lab-endpoint-${((idx - 1) % 3) + 1}`,
                source: "Ransomware simulator",
                status: idx % 2 === 0 ? "Closed" : "In progress",
              });
              idx += 1;
            }
          };

          pushIncidents("Critical", bdCritical);
          pushIncidents("High", bdHigh);
          pushIncidents("Medium", bdMedium);
          pushIncidents("Low", bdLow);

          const mapped = {
            meta: {
              from: saved.from,
              to: saved.to,
              generatedAt: saved.generatedAt,
              severities: saved.severities || [],
              simulationId: saved.simulationId || null,
              dataSources: {
                logs: "SIEM events",
                endpoints: "EDR telemetry",
              },
            },
            summary: {
              totalIncidents:
                incidents.length ||
                bdCritical + bdHigh + bdMedium + bdLow ||
                saved.data?.totalIncidents ||
                0,
              note:
                "This report is generated from local demo data. Connect the backend API to see real incidents.",
              severityBreakdown: {
                Critical: bdCritical,
                High: bdHigh,
                Medium: bdMedium,
                Low: bdLow,
              },
            },
            incidents,
            recommendations: [
              "Review detection rules that triggered during this period.",
              "Validate backup integrity and isolation controls.",
              "Update playbooks based on lessons learned from this simulation.",
            ],
          };

          if (!cancelled) {
            setReport(mapped);
            setErr("");
          }
          return;
        }

        throw new Error(`Report not found (${res.status})`);
      } catch (e) {
        if (!cancelled) setErr(String(e.message || e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // =============================
  // EXPORT
  // =============================
  function download(format) {
    // Backend export endpoint-i hazır olmayanda, formatlara uyğun sadə fayllar yaradılır
    if (report) {
      // 1) PDF → həm print dialoq, həm də HTML snapshot kimi yüklə
      if (format === "pdf") {
        try {
          const paper = document.querySelector(".rd-paper");
          const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${id} - SOC Report</title>
  <style>
    body { background:#f5f7fb; margin:0; padding:24px; display:flex; justify-content:center; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color:#0f1222; }
  </style>
</head>
<body>
  ${paper ? paper.outerHTML : "<p>No content</p>"}
</body>
</html>`;
          const blob = new Blob([html], { type: "text/html" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${id}.html`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } catch (e) {
          // fallback: sadəcə print et
          window.print();
        }
        return;
      }

      // 2) Word → daha zəngin RTF (başlıq + overview + incident cədvəli kimi)
      if (format === "docx") {
        const header =
          "{\\b SOC Security Incident Report}\\line\n" +
          `Report ID: ${id}\\line\n` +
          `Period: ${meta.from} -> ${meta.to}\\line\n` +
          `Generated: ${meta.generatedAt}\\line\n` +
          `Total Incidents: ${summary.totalIncidents || 0}\\line\n`;

        const execSummary =
          "\\line\\line {\\b 1. Executive Summary}\\line\n" +
          `${summary.note || ""}\\line\\line\n` +
          `{\\b Data sources:} ${meta.dataSources?.logs || ""}, ${meta
            .dataSources?.endpoints || ""}\\line\n` +
          `{\\b Filters:} ${(meta.severities || []).join(", ") || "All"}${
            meta.simulationId ? ` | Simulation: ${meta.simulationId}` : ""
          }\\line\n`;

        const sev = summary.severityBreakdown || {};
        const overview =
          "\\line\\line {\\b 2. Incident Overview}\\line\n" +
          `Critical: ${sev.Critical || 0}\\line\n` +
          `High: ${sev.High || 0}\\line\n` +
          `Medium: ${sev.Medium || 0}\\line\n` +
          `Low: ${sev.Low || 0}\\line\n`;

        const incidentHeader =
          "\\line\\line {\\b 3. Incident List}\\line\n" +
          "ID\\tab Time\\tab Severity\\tab Endpoint\\tab Source\\tab Status\\line\n";

        const incidentRows = incidents
          .map(
            (it) =>
              `${it.id || ""}\\tab ${String(it.time || "")}\\tab ${it.severity ||
                ""}\\tab ${it.endpoint || ""}\\tab ${it.source ||
                ""}\\tab ${it.status || ""}\\line\n`
          )
          .join("");

        const recLines =
          "\\line\\line {\\b 4. Recommendations}\\line\n" +
          (recs && recs.length
            ? recs.map((r) => `• ${r}\\line\n`).join("")
            : "No recommendations.\\line\n");

        const rtf =
          "{\\rtf1\\ansi\n" +
          header +
          execSummary +
          overview +
          incidentHeader +
          incidentRows +
          recLines +
          "}\n";
        const blob = new Blob([rtf], { type: "application/rtf" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${id}.rtf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return;
      }

      // 3) Excel → CSV
      if (format === "xlsx") {
        const header = "ID,Time,Severity,Endpoint,Source,Status";
        const rows = incidents.map((it) =>
          [it.id, it.time, it.severity, it.endpoint, it.source, it.status]
            .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
            .join(",")
        );
        const csv = [header, ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${id}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return;
      }
    }

    // Əgər report state boşdursa və ya backend hazırdırsa, server export endpoint-inə yönləndir
    window.location.href = `${API_BASE}/api/reports/${id}/export?format=${format}`;
  }

  // =============================
  // STATES
  // =============================
  if (loading) {
    return (
      <div className="rd-wrap">
        <div className="rd-loading">Loading report…</div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="rd-wrap">
        <div className="rd-error">{err}</div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="rd-wrap">
        <div className="rd-error">Report data is empty</div>
      </div>
    );
  }

  // =============================
  // DATA
  // =============================
  const meta = report.meta || {};
  const summary = report.summary || {};
  const incidents = report.incidents || [];
  const recs = report.recommendations || [];
  const bd = summary.severityBreakdown || {};

  // =============================
  // RENDER
  // =============================
  return (
    <div className="rd-wrap">
      {/* TOP BAR */}
      <div className="rd-topbar">
        <button className="rd-back" onClick={() => nav("/reports")}>
          ← Reports
        </button>

        <div className="rd-export">
          <button onClick={() => download("pdf")}>PDF</button>
          <button onClick={() => download("docx")}>Word</button>
          <button onClick={() => download("xlsx")}>Excel</button>
        </div>
      </div>

      {/* PAPER */}
      <div className="rd-paper">
        {/* HEADER */}
        <div className="rd-header">
          <div>
            <h1>SOC Security Incident Report</h1>

            <div className="rd-meta">
              <span>
                <b>Report ID:</b> {id}
              </span>
              <span>
                <b>Period:</b> {meta.from} → {meta.to}
              </span>
              <span>
                <b>Generated:</b> {meta.generatedAt}
              </span>
            </div>

            <div className="rd-badge">CONFIDENTIAL</div>
          </div>

          <div className="rd-kpis">
            <div className="kpi">
              <div className="kpi-label">Total Incidents</div>
              <div className="kpi-val">{summary.totalIncidents || 0}</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Critical</div>
              <div className="kpi-val">{bd.Critical || 0}</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">High</div>
              <div className="kpi-val">{bd.High || 0}</div>
            </div>
          </div>
        </div>

        <hr className="rd-hr" />

        {/* EXEC SUMMARY */}
        <section className="rd-section">
          <h2>1. Executive Summary</h2>
          <p className="rd-text">{summary.note}</p>

          <div className="rd-sourcebox">
            <div>
              <b>Data sources:</b>{" "}
              {meta.dataSources?.logs || "N/A"},{" "}
              {meta.dataSources?.endpoints || "N/A"}
            </div>
            <div>
              <b>Filters:</b>{" "}
              {(meta.severities || []).join(", ") || "All"}
              {meta.simulationId
                ? ` | Simulation: ${meta.simulationId}`
                : ""}
            </div>
          </div>
        </section>

        {/* OVERVIEW */}
        <section className="rd-section">
          <h2>2. Incident Overview</h2>

          <div className="rd-overview">
            <div className="ov-item">
              <span>Critical</span>
              <b>{bd.Critical || 0}</b>
            </div>
            <div className="ov-item">
              <span>High</span>
              <b>{bd.High || 0}</b>
            </div>
            <div className="ov-item">
              <span>Medium</span>
              <b>{bd.Medium || 0}</b>
            </div>
            <div className="ov-item">
              <span>Low</span>
              <b>{bd.Low || 0}</b>
            </div>
          </div>
        </section>

        {/* INCIDENT LIST */}
        <section className="rd-section">
          <h2>3. Incident List</h2>

          <div className="rd-tablewrap">
            <table className="rd-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Time</th>
                  <th>Severity</th>
                  <th>Endpoint</th>
                  <th>Source</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {incidents.slice(0, 25).map((it) => (
                  <tr key={it.id}>
                    <td className="mono">{it.id}</td>
                    <td className="mono">{String(it.time || "")}</td>
                    <td>
                      <span
                        className={`sev sev-${String(
                          it.severity || ""
                        ).toLowerCase()}`}
                      >
                        {it.severity}
                      </span>
                    </td>
                    <td>{it.endpoint}</td>
                    <td>{it.source}</td>
                    <td>{it.status}</td>
                  </tr>
                ))}

                {incidents.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty">
                      No incidents found for selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* RECOMMENDATIONS */}
        <section className="rd-section">
          <h2>4. Recommendations</h2>
          <ul className="rd-list">
            {recs.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
