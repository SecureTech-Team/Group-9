import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ReportExport() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:3001/api/reports/reports/${id}`)
      .then(res => {
        if (!res.ok) throw new Error("Report not found");
        return res.json();
      })
      .then(setReport)
      .catch(err => setError(err.message));
  }, [id]);

  if (error) return <div style={{ padding: 20 }}>{error}</div>;
  if (!report) return <div style={{ padding: 20 }}>Loading report…</div>;

  return (
    <div style={{ padding: 30 }}>
      <h1>Export Report</h1>
      <p><b>ID:</b> {report.id}</p>
      <p><b>Period:</b> {report.period.from} → {report.period.to}</p>
      <p><b>Total incidents:</b> {report.stats.total}</p>

      <h3>Select format</h3>
      <button>PDF</button>
      <button>Excel</button>
      <button>Word</button>
    </div>
  );
}

