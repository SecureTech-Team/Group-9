// src/pages/Pb.js
import React, { useState } from "react";
import "../style/Pb.css";

const PLAYBOOKS = {
  detection: {
    id: "detection",
    label: "Detection",
    description:
      "Detect mass file changes, suspicious processes and honey-file activity before full impact.",
    nodes: [
      {
        id: "start",
        title: "Playbook Start",
        type: "start",
        column: 0,
        row: 0,
        description: "Entry point for the detection playbook.",
        expectedResult: "Playbook is triggered by the simulation or alert.",
        actions: ["View triggering alert", "Check playbook version"],
      },
      {
        id: "mass-change",
        title: "Detect Mass File Changes",
        type: "detection",
        column: 1,
        row: 0,
        description:
          "Monitor endpoints for rapid file write operations and extension changes.",
        expectedResult:
          "Mass change activity is logged and forwarded to the SIEM.",
        actions: ["Open SIEM query", "Adjust threshold", "View raw logs"],
      },
      {
        id: "honeyfile",
        title: "Honey-File Alert",
        type: "detection",
        column: 2,
        row: 0,
        description:
          "Special decoy files (honey-files) are monitored. Any modification is a high-fidelity indicator.",
        expectedResult:
          "Honey-file access generates a high-severity alert with endpoint and user context.",
        actions: ["Inspect user activity", "Mark as test", "Open incident"],
      },
      {
        id: "process-tree",
        title: "Process Tree Analysis",
        type: "analysis",
        column: 3,
        row: 0,
        description:
          "Rebuild the process tree for the affected host to identify ransomware-like behavior.",
        expectedResult:
          "Suspicious parent process and spawned children are identified.",
        actions: ["Open EDR console", "Export process tree", "Mark IOC hashes"],
      },
      {
        id: "correlation",
        title: "Cross-Host Correlation",
        type: "enrichment",
        column: 4,
        row: 0,
        description:
          "Correlate alerts across multiple hosts to confirm whether this is a single host event or a wider outbreak.",
        expectedResult:
          "Determine scope of attack (single endpoint vs. lateral spread).",
        actions: ["Run correlation rule", "Tag affected hosts"],
      },
      {
        id: "escalate",
        title: "Escalate to Incident",
        type: "end",
        column: 5,
        row: 0,
        description:
          "If ransomware behavior is confirmed, create / update an incident and move to containment playbook.",
        expectedResult:
          "Incident ticket is opened with full context from the detection playbook.",
        actions: ["Open incident record", "Link to response playbook"],
      },
    ],
  },

  prevention: {
    id: "prevention",
    label: "Prevention",
    description:
      "Limit impact by enforcing strong endpoint controls, isolation and safe recovery from backups.",
    nodes: [
      {
        id: "start-prev",
        title: "Playbook Start",
        type: "start",
        column: 0,
        row: 0,
        description: "Entry point for the prevention playbook.",
        expectedResult: "Prevention controls are evaluated for the host.",
        actions: ["View host posture", "Check last backup time"],
      },
      {
        id: "backup-check",
        title: "Backup & Hash Check",
        type: "enrichment",
        column: 1,
        row: 0,
        description:
          "Verify that a recent backup exists and that file hashes match known-good state.",
        expectedResult:
          "Validated backup snapshot is available for fast recovery.",
        actions: ["View backup report", "Trigger integrity check"],
      },
      {
        id: "isolate",
        title: "Isolate Endpoint",
        type: "action",
        column: 2,
        row: 0,
        description:
          "Remove the endpoint from the network to prevent further spread.",
        expectedResult: "Endpoint loses network connectivity except to SOC tools.",
        actions: ["Send isolation command", "Confirm isolation status"],
      },
      {
        id: "kill-process",
        title: "Terminate Malicious Process",
        type: "action",
        column: 3,
        row: 0,
        description:
          "Terminate ransomware-like processes identified during detection.",
        expectedResult:
          "Malicious processes are killed and cannot continue encryption.",
        actions: ["Kill process remotely", "Block hash in EDR"],
      },
      {
        id: "account",
        title: "Lock Compromised Account",
        type: "action",
        column: 4,
        row: 0,
        description:
          "Temporarily disable user accounts suspected of being abused.",
        expectedResult:
          "Attacker cannot continue using the same credentials.",
        actions: ["Disable account", "Force password reset"],
      },
      {
        id: "recovery",
        title: "Recover from Clean Backup",
        type: "end",
        column: 5,
        row: 0,
        description:
          "Restore critical data from the last known-good snapshot after cleaning the host.",
        expectedResult:
          "Endpoint is restored to a healthy state with validated data.",
        actions: ["Launch recovery workflow", "Document recovery steps"],
      },
    ],
  },

  incident: {
    id: "incident",
    label: "Incident Response",
    description:
      "Combine detection and prevention into a full end-to-end ransomware incident response workflow.",
    nodes: [
      {
        id: "detect",
        title: "Confirm Detection",
        type: "detection",
        column: 0,
        row: 0,
        description:
          "Validate that detection signals indicate a real ransomware event.",
        expectedResult: "Incident is confirmed as genuine or a test.",
        actions: ["Review detection history", "Tag as test / real"],
      },
      {
        id: "contain",
        title: "Containment",
        type: "action",
        column: 1,
        row: 0,
        description:
          "Apply network isolation, process termination and account controls to stop the spread.",
        expectedResult:
          "No further encryption activity observed across the environment.",
        actions: ["Run isolation playbook", "Block indicators"],
      },
      {
        id: "rca",
        title: "Root Cause Analysis",
        type: "analysis",
        column: 2,
        row: 0,
        description:
          "Determine initial access vector and attacker path (phishing, RDP, exploit, etc.).",
        expectedResult:
          "Documented root cause and attack path for the incident record.",
        actions: ["Review timeline", "Collect forensic artifacts"],
      },
      {
        id: "eradicate",
        title: "Eradication",
        type: "action",
        column: 3,
        row: 0,
        description:
          "Remove malware, backdoors, persistence mechanisms and unauthorized accounts.",
        expectedResult:
          "Environment is free from attacker-controlled components.",
        actions: ["Remove persistence", "Re-image compromised hosts"],
      },
      {
        id: "recover-ir",
        title: "Recovery",
        type: "action",
        column: 4,
        row: 0,
        description:
          "Restore services and data in a controlled way, while continuing to monitor for relapse.",
        expectedResult:
          "Business services are back online and monitored for anomalies.",
        actions: ["Restore business services", "Enable heightened monitoring"],
      },
      {
        id: "lessons",
        title: "Lessons Learned",
        type: "end",
        column: 5,
        row: 0,
        description:
          "Capture lessons learned and update detection and prevention playbooks.",
        expectedResult:
          "Detection logic, training and controls are improved after the incident.",
        actions: ["Update rules", "Hold post-incident review", "Share report"],
      },
    ],
  },
};

const TAB_ORDER = ["detection", "prevention", "incident"];

function PlaybookNode({ node, isActive, onClick }) {
  return (
    <div
      className={`pb-node pb-node-${node.type} ${
        isActive ? "pb-node-active" : ""
      }`}
      onClick={() => onClick(node)}
    >
      <div className="pb-node-pill">{node.type.toUpperCase()}</div>
      <div className="pb-node-title">{node.title}</div>
    </div>
  );
}

export default function PlaybookPage() {
  const [activeTab, setActiveTab] = useState("detection");
  const [selectedNode, setSelectedNode] = useState(
    PLAYBOOKS["detection"].nodes[0]
  );

  const currentPlaybook = PLAYBOOKS[activeTab];

  const maxColumn = Math.max(
    ...currentPlaybook.nodes.map((n) => n.column || 0)
  );
  const columns = Array.from({ length: maxColumn + 1 }, (_, i) => i);

  return (
    <div className="pb-page">
      {/* top banner */}
      <div className="pb-top-banner">
        <div>
          <h1 className="pb-banner-title">
            Ransomware Simulation &amp; Response Orchestrator
          </h1>
          <p className="pb-banner-subtitle">
            Visual playbooks for Detection, Prevention and full Incident
            Response, aligned with your ransomware simulator.
          </p>
        </div>
        <div className="pb-banner-status">
          <span className="pb-status-dot" />
          <span className="pb-status-text">Playbook view</span>
        </div>
      </div>

      <div className="pb-layout">
        {/* LEFT: playbook meta */}
        <aside className="pb-side-left">
          <h2 className="pb-side-title">Playbooks</h2>
          <p className="pb-side-text">
            Switch between Detection, Prevention and Incident Response to see
            how the orchestrator executes each step.
          </p>

          <div className="pb-side-section">
            <div className="pb-side-label">Active playbook</div>
            <div className="pb-side-active-name">
              {currentPlaybook.label} Playbook
            </div>
            <p className="pb-side-active-desc">
              {currentPlaybook.description}
            </p>
          </div>

          <div className="pb-side-section">
            <div className="pb-side-label">Usage tips</div>
            <ul className="pb-side-list">
              <li>Click on any node to view details on the right.</li>
              <li>
                Use this view during the demo to walk through the simulated
                incident.
              </li>
              <li>Relate each node back to your backend scripts and logs.</li>
            </ul>
          </div>
        </aside>

        {/* CENTER: tabs + flowchart */}
        <section className="pb-center">
          <div className="pb-tabs">
            {TAB_ORDER.map((id) => (
              <button
                key={id}
                className={`pb-tab ${activeTab === id ? "pb-tab-active" : ""}`}
                onClick={() => {
                  setActiveTab(id);
                  setSelectedNode(PLAYBOOKS[id].nodes[0]);
                }}
              >
                {PLAYBOOKS[id].label}
              </button>
            ))}
          </div>

          <div className="pb-canvas-wrapper">
            <div className="pb-canvas">
              {columns.map((colIndex) => (
                <div key={colIndex} className="pb-column">
                  {currentPlaybook.nodes
                    .filter((n) => n.column === colIndex)
                    .sort((a, b) => (a.row || 0) - (b.row || 0))
                    .map((node) => (
                      <PlaybookNode
                        key={node.id}
                        node={node}
                        isActive={selectedNode?.id === node.id}
                        onClick={setSelectedNode}
                      />
                    ))}
                </div>
              ))}
            </div>
            <div className="pb-flow-hint">
              Flow direction: from left to right — from initial trigger to
              final outcome.
            </div>
          </div>
        </section>

        {/* RIGHT: node details */}
        <aside className="pb-side-right">
          <h2 className="pb-side-title">Node details</h2>

          {selectedNode ? (
            <>
              <div className="pb-node-detail-type">
                {selectedNode.type.toUpperCase()}
              </div>
              <h3 className="pb-node-detail-title">{selectedNode.title}</h3>
              <p className="pb-node-detail-text">
                {selectedNode.description}
              </p>

              <div className="pb-side-section">
                <div className="pb-side-label">Expected outcome</div>
                <p className="pb-node-detail-text">
                  {selectedNode.expectedResult}
                </p>
              </div>

              {selectedNode.actions && selectedNode.actions.length > 0 && (
                <div className="pb-side-section">
                  <div className="pb-side-label">Example actions</div>
                  <ul className="pb-side-list">
                    {selectedNode.actions.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="pb-node-detail-text">
              Select any node in the playbook to view details, expected
              outcome and example actions.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
