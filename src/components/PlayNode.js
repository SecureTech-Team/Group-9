// src/components/PlayNode.js
import React from "react";
import { Handle, Position } from "reactflow";
import "../style/PbNode.css";

export default function PlayNode({ data }) {
  const isDecision = data.type === "Decision";

  return (
    <div className={`pb-node-shell ${isDecision ? "pb-node-decision-shell" : ""}`}>
      {/* MITRE badge (üst sağ) */}
      {data.mitre && (
        <div className="mitre-badge">
          {data.mitre.id}
        </div>
      )}

      {/* Giriş handle – soldan gələn bütün oxlar */}
      <Handle type="target" position={Position.Left} />

      {/* Decision node üçün YES / NO çıxış handle-ları */}
      {isDecision ? (
        <>
          {/* YES → sağ */}
          <Handle
            type="source"
            id="a"
            position={Position.Right}
            className="decision-handle-yes"
          />
          {/* NO → aşağı */}
          <Handle
            type="source"
            id="b"
            position={Position.Bottom}
            className="decision-handle-no"
          />
        </>
      ) : (
        // Normal node → yalnız bir çıxış sağda
        <Handle type="source" position={Position.Right} />
      )}

      {/* Node daxili kontent */}
      <div className="pb-node-inner">
        {data.type && <div className="pb-node-type">{data.type}</div>}
        <div className="pb-node-title">{data.title}</div>
        {data.subtitle && (
          <div className="pb-node-subtitle">{data.subtitle}</div>
        )}
      </div>
    </div>
  );
}
