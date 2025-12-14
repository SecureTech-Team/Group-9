// src/pages/PlaybookFlow.js

import React, { useEffect, useState, useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  applyEdgeChanges,
  applyNodeChanges,
  MarkerType, // MarkerType import edildi
} from "reactflow";
import "reactflow/dist/style.css"; 

import PlayNode from "../components/PlayNode";
import { NODES_INCIDENT, EDGES_INCIDENT } from "./PlaybookNodes"; 

const nodeTypes = { play: PlayNode };

// Şaquli və Pilləli Avto-Layout Məntiqi
function autoLayoutStepped(nodes) {
  const spacingX = 180; 
  const spacingY = 160; 
  
  return nodes.map((n, index) => {
    const xOffset = (index % 2 === 0) ? 0 : 50; 
    
    return {
      ...n,
      position: {
        x: (index * spacingX) / 2 + xOffset,
        y: spacingY * index,
      },
      // Düyünün xüsusi sinifini də node obyektinə köçürürük
      className: n.className,
    };
  });
}

// Oxların Düzgün Formatlaşdırılması
const makeEdges = (edges) =>
  edges.map((e) => ({
    ...e,
    // Ox tipini smoothstep olaraq təyin edirik
    type: "smoothstep", 
    // Oxun sonuna ucluq əlavə edirik (qara/ağ)
    markerEnd: { 
      type: MarkerType.ArrowClosed, 
      width: 18, 
      height: 18,
      color: '#cbd5e1', // Açıq boz rəng
    },
    // Yes/No oxları üçün className (edge-yes/edge-no) PlaybookNodes-dan gəlir.
  }));


export default function PlaybookFlow() {
  const [flowNodes, setFlowNodes] = useState([]);
  const [flowEdges, setFlowEdges] = useState([]);
  const [selected, setSelected] = useState(null);

  // Məlumatların yüklənməsi və yerləşdirilməsi
  useEffect(() => {
    const baseNodes = NODES_INCIDENT.map(n => ({ 
      ...n, 
      type: "play",
    }));
    
    setFlowNodes(autoLayoutStepped(baseNodes));
    setFlowEdges(makeEdges(EDGES_INCIDENT));
  }, []); 

  const onNodesChange = useCallback(
    (changes) => setFlowNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) => setFlowEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const handleNodeClick = useCallback((_, node) => {
    setSelected(node);
  }, []);

  const hasDetails = !!selected;

  return (
    <div className={`flow-container ${hasDetails ? "has-details" : "no-details"}`}>
      <div className="flow-canvas-wrapper">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          nodeTypes={nodeTypes}
          onNodeClick={handleNodeClick}
          onPaneClick={() => setSelected(null)}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView 
          minZoom={0.2}
          maxZoom={4}
        >
          <Background gap={20} color="#334155" />
          <Controls />
        </ReactFlow>
      </div>

      {/* SAĞ PANEL: GENİŞLƏNMİŞ DETALLAR */}
      {selected && (
        <div className="right-panel">
          <h2 className="detail-type">{selected.data.type} Step</h2>
          <h3 className="detail-title">{selected.data.title}</h3>
          <p className="detail-subtitle">{selected.data.subtitle}</p>

          <div className="detail-section">
            <h4>Description</h4>
            <p className="detail-text">{selected.data.description}</p>
          </div>

          <div className="detail-section">
            <h4>MITRE ATT&amp;CK</h4>
            {selected.data.mitre && (
              <>
                <p><b>Tactic:</b> {selected.data.mitre.tactic}</p>
                <p><b>Technique:</b> {selected.data.mitre.technique} ({selected.data.mitre.id})</p>
              </>
            )}
          </div>
          
          {/* CORE STEPS / TASKS */}
          {selected.data.subSteps && selected.data.subSteps.length > 0 && (
            <div className="detail-section">
                <h4>Core Steps / Tasks</h4>
                <ul className="detail-list">
                    {selected.data.subSteps.map((step, index) => (
                        <li key={index}>{step}</li>
                    ))}
                </ul>
            </div>
          )}

        </div>
      )}
    </div>
  );
}