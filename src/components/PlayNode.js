import React from "react";

export default function PlayNode({ data }) {
  const mitre = data.mitre || {};

  return (
    <div className="pb-node">
      {/* --- MITRE Tactic Badge --- */}
      {mitre.tactic && (
        <div className={`pb-mitre-badge pb-mitre-${mitre.tactic.toLowerCase().replace(/\s+/g, '-')}`}>
          <span className="pb-mitre-id">{mitre.id}</span>
          <span className="pb-mitre-tactic">{mitre.tactic}</span>
          <span className="pb-mitre-tech">{mitre.technique}</span>
        </div>
      )}

      {/* --- Node inner content --- */}
      <div className="pb-node-inner">
        <div className="pb-node-type">{data.type}</div>
        <div className="pb-node-title">{data.title}</div>
        {data.subtitle && <div className="pb-node-subtitle">{data.subtitle}</div>}
      </div>
    </div>
  );
}
