import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/reports.css";
import GenerateReportModal from "../components/GenerateReportModal";
import CreateScheduleModal from "../components/CreateScheduleModal";

export default function Reports() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [activeTab, setActiveTab] = useState("library");
  const [generatedReports, setGeneratedReports] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [openScheduleModal, setOpenScheduleModal] = useState(false);

  /* =======================
     REPORT TEMPLATES
  ======================= */
  const templates = useMemo(
    () => [
      {
        key: "incident",
        title: "SOC Incident Report",
        desc: "Classic incident report including summary, incident list, and recommendations.",
        tag: "Operational",
      },
      {
        key: "executive",
        title: "Executive Summary Report",
        desc: "Management-friendly overview for the selected reporting period.",
        tag: "Management",
      },
      {
        key: "simulation",
        title: "Simulation Report",
        desc: "Simulation results with detection and response metrics.",
        tag: "Operational",
      },
      {
        key: "risk",
        title: "Risk & Vulnerability Report",
        desc: "Critical vulnerabilities, affected assets, and remediation plans.",
        tag: "Compliance",
      },
    ],
    []
  );

  function openGenerate(tpl) {
    setSelectedTemplate(tpl);
    setIsOpen(true);
  }

  /* =======================
     GENERATED REPORTS
  ======================= */
  useEffect(() => {
    if (activeTab !== "generated") return;

    const items = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("report:")) {
        try {
          items.push(JSON.parse(localStorage.getItem(key)));
        } catch {}
      }
    }

    items.sort((a, b) =>
      (b.generatedAt || "").localeCompare(a.generatedAt || "")
    );
    setGeneratedReports(items);
  }, [activeTab]);

  /* =======================
     RECURRING SCHEDULES
  ======================= */
  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("recurring:schedules") || "[]"
    );
    setSchedules(saved);
  }, []);

  function addSchedule(schedule) {
    const next = [...schedules, schedule];
    setSchedules(next);
    localStorage.setItem("recurring:schedules", JSON.stringify(next));
  }

  function deleteSchedule(id) {
    const next = schedules.filter((s) => s.id !== id);
    setSchedules(next);
    localStorage.setItem("recurring:schedules", JSON.stringify(next));
  }
function handleGenerate(payload) {
  const reportId = `RPT-${Date.now()}`;

  localStorage.setItem(
    `report:${reportId}`,
    JSON.stringify({
      reportId,
      generatedAt: new Date().toISOString(),
      ...payload,
      data: { totalIncidents: 8, criticalCount: 3, highCount: 5 },
    })
  );

  setIsOpen(false);

  // ✅ /app/reports/:id (relative)
  navigate(reportId); // /app/reports/{id}
  // alternativ: navigate(`/app/reports/${reportId}`);
}

  return (
    <div className="reports-page">
      <div className="reports-header">
        <h1>Reports</h1>
        <p className="reports-sub">
          Choose a report template, set filters, and generate a document.
        </p>
      </div>

      {/* TABS */}
      <div className="report-tabs">
        {["library", "generated", "recurring"].map((t) => (
          <button
            key={t}
            className={`tab ${activeTab === t ? "active" : ""}`}
            onClick={() => setActiveTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* LIBRARY */}
      {activeTab === "library" && (
        <div className="report-grid">
          {templates.map((tpl) => (
            <div key={tpl.key} className="report-card">
              <span className="pill">{tpl.tag}</span>
              <h3>{tpl.title}</h3>
              <p>{tpl.desc}</p>
              <button className="btn-primary" onClick={() => openGenerate(tpl)}>
                Generate report
              </button>
            </div>
          ))}
        </div>
      )}

      {/* GENERATED */}
      {activeTab === "generated" && (
        <div className="generated-list">
          {generatedReports.length === 0 ? (
            <div className="generated-empty">No generated reports yet.</div>
          ) : (
            <table className="generated-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Generated</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {generatedReports.map((r) => (
                  <tr key={r.reportId}>
                    <td>{r.reportId}</td>
                    <td>{r.type || "Incident"}</td>
                    <td>{r.generatedAt}</td>
                    <td>
                      <button
                        className="view-btn"
                         onClick={() => navigate(r.reportId)} 
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}


      {/* RECURRING */}
      {activeTab === "recurring" && (
  <div className="scheduled-card">
    <div className="scheduled-header">
      <h2>Scheduled Reports</h2>
      <button
        className="btn-primary"
        onClick={() => setOpenScheduleModal(true)}
      >
        + Create schedule
      </button>
    </div>

    {schedules.length === 0 ? (
      <div className="generated-empty">
        No recurring schedules yet.
      </div>
    ) : (
      <div className="scheduled-table-wrap">
        <table className="scheduled-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Frequency</th>
              <th>Format</th>
              <th>Scope</th>
              <th>Status</th>
              <th>Next run</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.frequency}</td>
                <td>{s.format}</td>
                <td>{s.scope}</td>
                <td className="status-active">{s.status}</td>
                <td>{s.nextRun}</td>
                <td className="schedule-actions">
                  <button
                    className="delete-btn"
                    onClick={() => deleteSchedule(s.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}

    <p className="schedule-note">
      ℹ️ Schedules are stored locally for demo purposes.
    </p>

    <CreateScheduleModal
      open={openScheduleModal}
      onClose={() => setOpenScheduleModal(false)}
      onSave={addSchedule}
    />
  </div>
)}


      <GenerateReportModal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        template={selectedTemplate}
        onGenerate={handleGenerate}
      />
    </div>
  );
}
