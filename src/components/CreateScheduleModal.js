import { useState } from "react";
import "../style/reports.css";

export default function CreateScheduleModal({ open, onClose, onSave }) {
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState("weekly");
  const [format, setFormat] = useState("PDF");
  const [scope, setScope] = useState("Critical, High");

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      id: `SCH-${Date.now()}`,
      name,
      frequency,
      format,
      scope,
      status: "Active",
      nextRun: frequency === "weekly" ? "Next Monday 09:00" : "1st of next month",
    });
    onClose();
  }
  

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Create recurring report</h3>

        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />

          <label>Frequency</label>
          <select value={frequency} onChange={(e) => setFrequency(e.target.value)}>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>

          <label>Format</label>
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option>PDF</option>
            <option>Excel</option>
          </select>

          <label>Scope</label>
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            <option>Critical, High</option>
            <option>All severities</option>
          </select>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
