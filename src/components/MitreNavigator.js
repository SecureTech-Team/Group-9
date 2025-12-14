import { useState } from "react";
import { MITRE_TACTICS, MITRE_TECHNIQUES } from "../mitre/mitreData";

export default function MitreNavigator({ onTechniqueDrop }) {
  const [open, setOpen] = useState(null);

  return (
    <div className="mitre-panel">
      <h3 className="mitre-title">MITRE ATT&CK Navigator</h3>

      {MITRE_TACTICS.map(t => (
        <div key={t.id} className="mitre-tactic">
          <div
            className="mitre-tactic-header"
            onClick={() => setOpen(open === t.id ? null : t.id)}
          >
            <span>{t.id}</span> — {t.name}
          </div>

          {open === t.id && (
            <div className="mitre-tech-list">
              {MITRE_TECHNIQUES[t.id]?.map(tech => (
                <div
                  key={tech.id}
                  className="mitre-tech-item"
                  draggable
                  onDragStart={({ dataTransfer }) => {
                    dataTransfer.setData("application/json", JSON.stringify({
                      tactic: t,
                      technique: tech
                    }));
                  }}
                >
                  {tech.id} — {tech.name}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
