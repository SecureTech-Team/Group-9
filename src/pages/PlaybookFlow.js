// src/pages/PlaybookFlow.js
import React, { useState, useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  applyEdgeChanges,
  applyNodeChanges
} from "reactflow";
import PlayNode from "../components/PlayNode";

const nodeTypes = {
  play: PlayNode
};

import "reactflow/dist/style.css";
import "../style/playbook.css";
import { NODES, EDGES } from "./PlayNode";

export default function PlaybookFlow() {
  const [nodes, setNodes] = useState(NODES);
  const [edges, setEdges] = useState(EDGES);
  const [selectedNode, setSelectedNode] = useState(null);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onNodeClick = (e, node) => {
    setSelectedNode(node);
  };

  const onPaneClick = () => {
    setSelectedNode(null);
  };

  return (
    <div className="pb-container">
      <div className="pb-flow-wrapper">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <Background color="#1e293b" gap={22} />
          <Controls />
        </ReactFlow>
      </div>

      {/* SAĞ PANEL — yalnız NODE seçiləndə */}
      {selectedNode && (
        <div className="pb-sidepanel">
          <h2>{selectedNode.data.title}</h2>
          <p className="pb-desc">{selectedNode.data.description}</p>

          <div className="pb-section">
            <h3>MITRE ATT&CK</h3>
            <p><b>Tactic:</b> {selectedNode.data.mitre.tactic}</p>
            <p><b>Technique:</b> {selectedNode.data.mitre.technique}</p>
            <p className="pb-mitre-desc">{selectedNode.data.mitre.details}</p>
          </div>

          <div className="pb-section">
            <h3>Expected Outcome</h3>
            <p>{selectedNode.data.outcome}</p>
          </div>

          <div className="pb-section">
            <h3>Recommended Actions</h3>
            <ul>
              {selectedNode.data.actions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
