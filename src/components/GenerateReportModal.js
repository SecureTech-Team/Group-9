import React, { useState } from "react";
import "./GenerateReportModal.css";

export default function GenerateReportModal({
  open,
  onClose,
  template,
  onGenerate,
}) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [severities, setSeverities] = useState(["Critical", "High"]);

  if (!open) return null;

  function toggleSeverity(s) {
    setSeverities((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  function submit() {
    onGenerate({
      type: template?.key,
      from,
      to,
      severities,
    });
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h2>Generate report</h2>
        <p>Template: {template?.title}</p>

        <label>From</label>
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />

        <label>To</label>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />

        <div className="sev-select">
          {["Critical", "High", "Medium", "Low"].map((s) => (
            <button
              key={s}
              className={severities.includes(s) ? "active" : ""}
              onClick={() => toggleSeverity(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="modal-actions">
          <button onClick={onClose}>Cancel</button>
          <button className="primary" onClick={submit}>
            Generate
          </button>
        </div>
      </div>
    </div>
  );
}
