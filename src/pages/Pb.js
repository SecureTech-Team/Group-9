// src/pages/Pb.js
import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
} from "react";

import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  MarkerType,
  applyNodeChanges,
  applyEdgeChanges,
} from "reactflow";

import "reactflow/dist/style.css";
import "../style/Pb.css";

import PlayNode from "../components/PlayNode";

const nodeTypes = { play: PlayNode };

/* ============================================================
   HIERARCHY / TREE AUTO-LAYOUT (left → right, səviyyələr üzrə)
   ============================================================ */

function autoLayoutTree(nodes, edges) {
  const graph = {};
  const indegree = {};

  nodes.forEach((n) => {
    graph[n.id] = [];
    indegree[n.id] = 0;
  });

  edges.forEach((e) => {
    graph[e.source].push({
      target: e.target,
      handle: e.sourceHandle || null,
    });
    indegree[e.target] = (indegree[e.target] || 0) + 1;
  });

  const level = {};
  const queue = [];

  // root-level node-lar (start)
  nodes.forEach((n) => {
    if (!indegree[n.id]) {
      level[n.id] = 0;
      queue.push(n.id);
    }
  });

  // BFS ilə level hesablanması
  while (queue.length > 0) {
    const cur = queue.shift();
    const curLevel = level[cur] ?? 0;

    graph[cur].forEach((edge) => {
      const next = edge.target;
      const nextLevel = curLevel + 1;

      if (level[next] === undefined || nextLevel > level[next]) {
        level[next] = nextLevel;
        queue.push(next);
      }
    });
  }

  // level → node-lar
  const levelGroups = {};
  Object.entries(level).forEach(([id, lv]) => {
    if (!levelGroups[lv]) levelGroups[lv] = [];
    levelGroups[lv].push(id);
  });

  const spacingX = 280;
  const spacingY = 170;

  return nodes.map((n) => {
    const lv = level[n.id] ?? 0;
    const idx = levelGroups[lv]?.indexOf(n.id) ?? 0;

    return {
      ...n,
      position: {
        x: lv * spacingX,
        y: idx * spacingY,
      },
    };
  });
}

/* ============================================================
   SUBTREE FILTER – Seçilən node → yalnız onun branch-i göstərilir
   ============================================================ */

function getSubtreeFlow(selectedId, nodes, edges) {
  if (!selectedId) return { subNodes: nodes, subEdges: edges };

  const visited = new Set([selectedId]);
  const queue = [selectedId];
  const subEdges = [];

  while (queue.length > 0) {
    const current = queue.shift();

    edges.forEach((e) => {
      if (e.source === current) {
        subEdges.push(e);
        if (!visited.has(e.target)) {
          visited.add(e.target);
          queue.push(e.target);
        }
      }
    });
  }

  const subNodes = nodes.filter((n) => visited.has(n.id));
  return { subNodes, subEdges };
}

/* ============================================================
   HIGHLIGHT – Seçilən node + ona bağlı edge/node-lar
   ============================================================ */

function getGraphRelations(selectedId, nodes, edges) {
  if (!selectedId) return { relatedNodes: new Set(), relatedEdges: new Set() };

  const relatedNodes = new Set([selectedId]);
  const relatedEdges = new Set();

  edges.forEach((e) => {
    if (e.source === selectedId || e.target === selectedId) {
      relatedEdges.add(e.id);
      relatedNodes.add(e.source);
      relatedNodes.add(e.target);
    }
  });

  return { relatedNodes, relatedEdges };
}

/* =================== PLAYBOOK DATA =================== */

const playbooks = {
  realCase: {
    id: "realCase",
    label: "Real Ransom Case",
    description:
      "End-to-end walk through of a real ransomware intrusion: alert, confirm encryption, isolate, eradicate, and restore.",
    nodes: [
      {
        id: "rc-start",
        className: "pb-node pb-node-start",
        data: {
          title: "EDR Ransomware Alert",
          subtitle: "High-severity",
          type: "Start",
          expected:
            "Alert triggered on ransomware behaviour (suspicious encryption + ransom note drop).",
          actions: [
            "Validate alert source & severity",
            "Note host, user, process hash",
            "Page on-call IR lead",
          ],
          steps: [
            "Confirm alert is not a test or known benign tool.",
            "Capture host, user, process, and timestamp from the alert.",
            "Open an incident ticket and attach raw EDR evidence.",
          ],
          mitre: {
            id: "T1486",
            tactic: "Impact",
            technique: "Data Encrypted for Impact",
            description:
              "Ransomware encrypts files to force payment; initial alert often maps here.",
            class: "impact",
          },
        },
      },
      {
        id: "rc-triage",
        className: "pb-node pb-node-blue",
        data: {
          title: "Rapid Triage",
          subtitle: "Is it real?",
          type: "Detection",
          expected: "Confirm encryption activity and note volume of impacted files.",
          actions: [
            "Check for new ransom notes",
            "Validate file extensions changes",
            "Identify parent/child processes",
          ],
          steps: [
            "List recent file renames/extensions on the host.",
            "Search for ransom note filenames in temp and user folders.",
            "Map parent/child process tree to find launcher and encryptor.",
          ],
          mitre: {
            id: "T1059",
            tactic: "Execution",
            technique: "Command & Scripting Interpreter",
            description:
              "Many ransomware samples are spawned via scripts or LOLBins.",
            class: "execution",
          },
        },
      },
      {
        id: "rc-decision",
        className: "pb-node pb-node-decision pb-node-orange",
        data: {
          title: "Encryption Confirmed?",
          subtitle: "Decision",
          type: "Decision",
          expected:
            "If encryption confirmed → isolate immediately; if not → continue monitoring.",
          actions: ["Check file entropy spikes", "Verify ransom note presence"],
          steps: [
            "Look at SIEM/EDR telemetry for mass file change rule hits.",
            "Confirm ransom note hash and file count of encrypted items.",
            "Escalate severity to SEV-1 if encryption is active.",
          ],
          mitre: {
            id: "D-ENCRYPT",
            tactic: "Analysis",
            technique: "Decision Point",
            description:
              "Gate to avoid over-isolating; once confirmed, containment must be immediate.",
            class: "analysis",
          },
        },
      },
      {
        id: "rc-isolate",
        className: "pb-node pb-node-orange",
        data: {
          title: "Isolate Host",
          subtitle: "EDR/NAC",
          type: "Containment",
          expected: "Endpoint removed from network, command/control blocked.",
          actions: ["Send EDR isolate", "Disable NIC via NAC", "Block C2 IOCs"],
          steps: [
            "Trigger EDR isolation API call and verify status.",
            "If EDR fails, quarantine via NAC or hypervisor console.",
            "Block malicious domains/IPs seen in the case across edge devices.",
          ],
          mitre: {
            id: "T1562",
            tactic: "Defense Evasion",
            technique: "Network Isolation",
            description:
              "Isolation limits further encryption and lateral movement.",
            class: "defense",
          },
        },
      },
      {
        id: "rc-kill",
        className: "pb-node pb-node-blue",
        data: {
          title: "Kill Encryptor",
          subtitle: "Process & hash",
          type: "Action",
          expected: "Malicious processes terminated and blocked globally.",
          actions: ["Terminate PID", "Add hash to blocklist", "Revoke tokens"],
          steps: [
            "Terminate encryptor PID and its parent using EDR live response.",
            "Block associated hash and signer in EDR globally.",
            "Invalidate access tokens/refresh sessions used by the process.",
          ],
          mitre: {
            id: "T1106",
            tactic: "Execution",
            technique: "Native API",
            description:
              "Encryptors frequently call filesystem APIs in tight loops.",
            class: "execution",
          },
        },
      },
      {
        id: "rc-forensic",
        className: "pb-node pb-node-purple",
        data: {
          title: "Forensic Capture",
          subtitle: "Snapshot",
          type: "Enrichment",
          expected:
            "Volatile data saved: memory, ransom note, recent binaries, network connections.",
          actions: ["Memory capture", "Collect ransom note", "Copy encryptor"],
          steps: [
            "Collect memory image or triage capture (handles, connections).",
            "Copy ransom note and encryptor binary to IR share.",
            "Export network connections and ARP cache for timeline.",
          ],
          mitre: {
            id: "T1005",
            tactic: "Collection",
            technique: "Data from Local System",
            description:
              "Evidence collection enables attribution and key recovery attempts.",
            class: "collection",
          },
        },
      },
      {
        id: "rc-restore",
        className: "pb-node pb-node-green",
        data: {
          title: "Restore & Validate",
          subtitle: "Clean backup",
          type: "Recovery",
          expected:
            "Endpoint restored from clean snapshot; encryption halted and verified.",
          actions: ["Select clean backup", "Restore files", "Verify integrity"],
          steps: [
            "Pick backup prior to encryption start time and verify hash manifest.",
            "Restore system/files to isolated VLAN for verification first.",
            "Run AV/EDR scan on restored image before reconnecting.",
          ],
          mitre: {
            id: "T1078-B",
            tactic: "Recovery",
            technique: "Verified Backups",
            description:
              "Clean, validated backups are the primary path to full recovery.",
            class: "recovery",
          },
        },
      },
      {
        id: "rc-lessons",
        className: "pb-node pb-node-red",
        data: {
          title: "Lessons & Hardening",
          subtitle: "Close incident",
          type: "Closure",
          expected:
            "IOC sharing, rule tuning, MFA enforcement, and privileged access review completed.",
          actions: ["Publish report", "Tune detections", "Review privileged access"],
          steps: [
            "Add IOCs to SIEM/EDR detections and validate alerting.",
            "Run MFA/privilege gap assessment on affected accounts.",
            "Publish IR report with dwell time, root cause, and control gaps.",
          ],
          mitre: {
            id: "LESSON",
            tactic: "Process",
            technique: "Post-Incident Review",
            description: "Closing the loop improves readiness for next cases.",
            class: "process",
          },
        },
      },
    ],
    edges: [
      { id: "rc-e1", source: "rc-start", target: "rc-triage" },
      {
        id: "rc-e2",
        source: "rc-triage",
        target: "rc-decision",
        type: "smoothstep",
      },
      {
        id: "rc-e3-yes",
        source: "rc-decision",
        target: "rc-isolate",
        sourceHandle: "a",
        className: "edge-yes",
        label: "YES",
      },
      {
        id: "rc-e3-no",
        source: "rc-decision",
        target: "rc-lessons",
        sourceHandle: "b",
        className: "edge-no",
        label: "NO (monitor)",
      },
      { id: "rc-e4", source: "rc-isolate", target: "rc-kill" },
      { id: "rc-e5", source: "rc-kill", target: "rc-forensic" },
      { id: "rc-e6", source: "rc-forensic", target: "rc-restore" },
      { id: "rc-e7", source: "rc-restore", target: "rc-lessons" },
    ],
  },

  detection: {
    id: "detection",
    label: "Detection",
    description:
      "Detect mass file changes, branch on honey-file signals, and choose YES/NO paths for escalation vs monitoring.",
    nodes: [
      {
        id: "d-start",
        className: "pb-node pb-node-start",
        data: {
          title: "Simulation Start",
          subtitle: "Benign encryption scenario",
          type: "Start",
          expected:
            "Playbook is triggered when the ransomware simulator starts.",
          actions: ["Show simulation panel", "Verify test folder path"],
          mitre: {
            id: "T1060",
            tactic: "Execution",
            technique: "Benign Encryptor",
            description:
              "Represents the initial activity generated by the lab ransomware simulator.",
            class: "execution",
          },
        },
      },
      {
        id: "d-decision-mass",
        className: "pb-node pb-node-decision pb-node-orange",
        data: {
          title: "Mass File Changes?",
          subtitle: "Decision",
          type: "Decision",
          expected:
            "If mass file change alert fired, proceed to review; otherwise monitor.",
          actions: ["Check SIEM rule hit", "Validate noise level", "Confirm host/user"],
          mitre: {
            id: "D-MASS",
            tactic: "Analysis",
            technique: "Decision Point",
            description: "Branch on whether mass file change rule triggered.",
            class: "analysis",
          },
        },
      },
      {
        id: "d-mass",
        className: "pb-node pb-node-blue",
        data: {
          title: "Detect Mass File Changes",
          subtitle: "MASS_FILE_CHANGE",
          type: "Detection",
          expected:
            "Spike in file modifications is detected and logged to the SIEM.",
          actions: ["View SIEM query", "Tweak threshold", "Check raw logs"],
          mitre: {
            id: "T1485",
            tactic: "Impact",
            technique: "Data Destruction (simulated)",
            description:
              "Mass file modifications often map to destructive ransomware behaviour.",
            class: "impact",
          },
        },
      },
      {
        id: "d-decision-honey",
        className: "pb-node pb-node-decision pb-node-orange",
        data: {
          title: "Honey-File Touched?",
          subtitle: "Decision",
          type: "Decision",
          expected:
            "If honey-file alert exists, treat as high fidelity; otherwise keep monitoring.",
          actions: ["Validate decoy path", "Identify accessing user", "Escalate severity"],
          mitre: {
            id: "D-HONEY",
            tactic: "Analysis",
            technique: "Decision Point",
            description: "Branch on decoy/honey-file activity.",
            class: "analysis",
          },
        },
      },
      {
        id: "d-honey",
        className: "pb-node pb-node-green",
        data: {
          title: "Honey-File Alert",
          subtitle: "Decoy file touched",
          type: "High-Fidelity Alert",
          expected:
            "Any modification to honey-files raises a high-severity alert.",
          actions: ["Inspect user account", "Mark as test", "Open incident"],
          mitre: {
            id: "T1565",
            tactic: "Impact",
            technique: "Data Manipulation (decoy)",
            description:
              "Decoy assets support high-confidence detection of malicious encryption attempts.",
            class: "impact",
          },
        },
      },
      {
        id: "d-monitor",
        className: "pb-node pb-node-blue",
        data: {
          title: "Monitor & Tune",
          subtitle: "No strong signal",
          type: "Monitoring",
          expected:
            "Keep watching telemetry; tune rules if benign; escalate if new signals appear.",
          actions: ["Increase watch on host", "Adjust thresholds", "Document FP rationale"],
          mitre: {
            id: "MON",
            tactic: "Process",
            technique: "Monitoring",
            description: "Low-signal path with continued observation.",
            class: "process",
          },
        },
      },
      {
        id: "d-proc",
        className: "pb-node pb-node-orange",
        data: {
          title: "Process Tree Analysis",
          subtitle: "Parent & children",
          type: "Analysis",
          expected:
            "Suspicious parent process and child encryptor are identified.",
          actions: ["Open EDR console", "Export process tree", "Tag IOC hash"],
          mitre: {
            id: "T1059",
            tactic: "Execution",
            technique: "Command & Scripting Interpreter",
            description:
              "Many ransomware families are launched from script interpreters or LOLBins.",
            class: "execution",
          },
        },
      },
      {
        id: "d-scope",
        className: "pb-node pb-node-purple",
        data: {
          title: "Cross-Host Correlation",
          subtitle: "Lateral spread?",
          type: "Enrichment",
          expected:
            "Check if similar activity is happening across other endpoints.",
          actions: ["Run correlation rule", "Tag affected hosts"],
          mitre: {
            id: "T1021",
            tactic: "Lateral Movement",
            technique: "Remote Services (simulated)",
            description:
              "Correlating hosts reveals whether activity is isolated or moving laterally.",
            class: "lateral",
          },
        },
      },
      {
        id: "d-end",
        className: "pb-node pb-node-red",
        data: {
          title: "Escalate to Incident",
          subtitle: "Create IR ticket",
          type: "Escalation",
          expected:
            "Incident is opened and handed over to the Response playbook.",
          actions: ["Open incident view", "Link to IR playbook"],
          mitre: {
            id: "IR-FLOW",
            tactic: "Process",
            technique: "SOC Escalation",
            description:
              "Formal hand-off of confirmed ransomware behaviour to the incident response process.",
            class: "process",
          },
        },
      },
    ],
    edges: [
      { id: "d-e0", source: "d-start", target: "d-decision-mass" },
      {
        id: "d-e1-yes",
        source: "d-decision-mass",
        target: "d-mass",
        sourceHandle: "a",
        className: "edge-yes",
        label: "YES",
      },
      {
        id: "d-e1-no",
        source: "d-decision-mass",
        target: "d-monitor",
        sourceHandle: "b",
        className: "edge-no",
        label: "NO",
      },
      { id: "d-e2", source: "d-mass", target: "d-decision-honey" },
      {
        id: "d-e3-yes",
        source: "d-decision-honey",
        target: "d-honey",
        sourceHandle: "a",
        className: "edge-yes",
        label: "YES",
      },
      {
        id: "d-e3-no",
        source: "d-decision-honey",
        target: "d-monitor",
        sourceHandle: "b",
        className: "edge-no",
        label: "NO",
      },
      { id: "d-e4", source: "d-honey", target: "d-proc" },
      { id: "d-e5", source: "d-proc", target: "d-scope" },
      { id: "d-e6", source: "d-scope", target: "d-end" },
    ],
  },

  prevention: {
    id: "prevention",
    label: "Prevention",
    description:
      "Limit impact through isolation, process termination and safe restore from known-good backups.",
    nodes: [
      {
        id: "p-start",
        className: "pb-node pb-node-start",
        data: {
          title: "Prevention Start",
          subtitle: "From confirmed incident",
          type: "Start",
          expected: "Triggered when detection confirms ransomware behaviour.",
          actions: ["Receive incident context", "Confirm scope"],
          mitre: {
            id: "IR-START",
            tactic: "Process",
            technique: "IR Trigger",
            description:
              "Kicks off the containment and recovery actions after a confirmed detection.",
            class: "process",
          },
        },
      },
      {
        id: "p-backup",
        className: "pb-node pb-node-purple",
        data: {
          title: "Backup & Hash Check",
          subtitle: "Verify snapshot",
          type: "Enrichment",
          expected:
            "Recent backup exists and hashes match known-good baseline.",
          actions: ["List available backups", "Run hash integrity check"],
          mitre: {
            id: "T1078-B",
            tactic: "Recovery",
            technique: "Verified Backups",
            description:
              "Validated backups are critical to recovering from destructive ransomware.",
            class: "recovery",
          },
        },
      },
      {
        id: "p-isolate",
        className: "pb-node pb-node-orange",
        data: {
          title: "Isolate Endpoint",
          subtitle: "EDR / NAC",
          type: "Containment",
          expected: "Endpoint is removed from the network.",
          actions: ["Send isolation command", "Confirm isolation"],
          mitre: {
            id: "T1562",
            tactic: "Defense Evasion",
            technique: "Network Isolation",
            description:
              "Isolation prevents further lateral movement and command-and-control activity.",
            class: "defense",
          },
        },
      },
      {
        id: "p-kill",
        className: "pb-node pb-node-blue",
        data: {
          title: "Terminate Malicious Process",
          subtitle: "Kill encryptor",
          type: "Action",
          expected: "Malicious processes are terminated so encryption stops.",
          actions: ["Kill process", "Block hash globally"],
          mitre: {
            id: "T1486",
            tactic: "Impact",
            technique: "Data Encrypted for Impact",
            description:
              "Stopping the encryptor process limits additional encryption operations.",
            class: "impact",
          },
        },
      },
      {
        id: "p-account",
        className: "pb-node pb-node-green",
        data: {
          title: "Lock Compromised Account",
          subtitle: "Disable user",
          type: "Action",
          expected:
            "Attacker can no longer move laterally using the same credentials.",
          actions: ["Disable AD account", "Force password reset"],
          mitre: {
            id: "T1078",
            tactic: "Persistence",
            technique: "Valid Accounts",
            description:
              "Disabling abused accounts cuts off access to legitimate credentials.",
            class: "defense",
          },
        },
      },
      {
        id: "p-recover",
        className: "pb-node pb-node-red",
        data: {
          title: "Recover from Clean Backup",
          subtitle: "Validated snapshot",
          type: "Recovery",
          expected:
            "Endpoint and files are restored from a clean, verified backup.",
          actions: ["Launch restore workflow", "Document recovery status"],
          mitre: {
            id: "REC-FLOW",
            tactic: "Recovery",
            technique: "Restore Services",
            description:
              "Controlled recovery after containment ensures a clean environment.",
            class: "recovery",
          },
        },
      },
    ],
    edges: [
      { id: "p-e1", source: "p-start", target: "p-backup" },
      { id: "p-e2", source: "p-backup", target: "p-isolate" },
      { id: "p-e3", source: "p-isolate", target: "p-kill" },
      { id: "p-e4", source: "p-kill", target: "p-account" },
      { id: "p-e5", source: "p-account", target: "p-recover" },
    ],
  },

  incident: {
    id: "incident",
    label: "Incident Response",
    description:
      "Official IR phases: Preparation → Detection & Analysis → Containment → Eradication & Recovery → Lessons Learned.",
    nodes: [
      {
        id: "prep",
        className: "pb-node pb-node-start",
        data: {
          title: "Preparation",
          subtitle: "Build readiness",
          type: "Preparation",
          expected: "Environment, tools and SOC readiness validated.",
          actions: [
            "Validate backups",
            "Confirm EDR coverage",
            "Ensure SIEM logging policy",
          ],
          mitre: {
            id: "PREP",
            tactic: "Preparation",
            technique: "Readiness",
            description:
              "Prepares SOC to detect, contain and recover incidents.",
            class: "process",
          },
        },
      },
      {
        id: "detect",
        className: "pb-node pb-node-blue",
        data: {
          title: "Detection & Analysis",
          subtitle: "True positive?",
          type: "Detection",
          expected: "Incident validated; severity determined.",
          actions: ["Review alerts", "Check IOCs", "Begin forensic timeline"],
          mitre: {
            id: "TA0001",
            tactic: "Recon/Analysis",
            technique: "Alert Validation",
            description:
              "Determines whether an alert represents malicious behaviour.",
            class: "analysis",
          },
        },
      },
      {
        id: "d-q1",
        className: "pb-node pb-node-decision pb-node-orange",
        data: {
          title: "Is this a True Positive?",
          subtitle: "Decision required",
          type: "Decision",
          expected:
            "True Positive → proceed to Containment. False Positive → go to Lessons Learned.",
          actions: ["Verify logs", "Get SOC approval", "Run second opinion"],
          mitre: {
            id: "D-Q",
            tactic: "Analysis",
            technique: "Decision Point",
            description:
              "Crucial point before irreversible containment actions are executed.",
            class: "analysis",
          },
        },
      },
      {
        id: "contain",
        className: "pb-node pb-node-orange",
        data: {
          title: "Containment",
          subtitle: "Stop the bleeding",
          type: "Containment",
          expected:
            "Ransomware encryption isolated; no lateral movement detected.",
          actions: ["Isolate host", "Block IP/domain", "Disable account"],
          mitre: {
            id: "T1562",
            tactic: "Defense Evasion",
            technique: "Network Segmentation",
            description:
              "Containment prevents further encryption and attacker movement.",
            class: "defense",
          },
        },
      },
      {
        id: "eradicate",
        className: "pb-node pb-node-green",
        data: {
          title: "Eradication & Recovery",
          subtitle: "Remove footholds & restore",
          type: "Recovery",
          expected:
            "Malicious processes removed, persistence eliminated, clean restore performed.",
          actions: [
            "Kill malware processes",
            "Remove persistence",
            "Restore system from backup",
          ],
          mitre: {
            id: "T1486",
            tactic: "Impact",
            technique: "Data Restoration",
            description:
              "Ensures the system is clean and returns safely to operational state.",
            class: "recovery",
          },
        },
      },
      {
        id: "lessons",
        className: "pb-node pb-node-red",
        data: {
          title: "Post-Incident Activity",
          subtitle: "Lessons Learned",
          type: "Closure",
          expected:
            "Detection logic and SOC readiness improved based on findings.",
          actions: ["Write report", "Update rules", "Improve training"],
          mitre: {
            id: "LESSON",
            tactic: "Process",
            technique: "Post-Incident Review",
            description:
              "SOC updates defenses and rules to prevent future incidents.",
            class: "process",
          },
        },
      },
    ],
    edges: [
      { id: "i1", source: "prep", target: "detect" },
      { id: "i2", source: "detect", target: "d-q1" },
      {
        id: "i3-yes",
        source: "d-q1",
        target: "contain",
        sourceHandle: "a",
        className: "edge-yes",
        label: "YES",
      },
      {
        id: "i3-no",
        source: "d-q1",
        target: "lessons",
        sourceHandle: "b",
        className: "edge-no",
        label: "NO",
      },
      { id: "i4", source: "contain", target: "eradicate" },
      { id: "i5", source: "eradicate", target: "lessons" },
    ],
  },
};

const makeEdges = (edges) =>
  edges.map((e) => ({
    ...e,
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
  }));

export default function PlaybookPage() {
  const [activeTab, setActiveTab] = useState("realCase");
  const [rawNodes, setRawNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [search, setSearch] = useState("");
  const [rfInstance, setRfInstance] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [visibleIds, setVisibleIds] = useState(new Set());

  const activePlaybook = playbooks[activeTab] || playbooks.realCase;

  /* TAB dəyişəndə playbook yüklenir */
  useEffect(() => {
    if (!activePlaybook || !activePlaybook.nodes || !activePlaybook.edges) return;
    
    const baseNodes = activePlaybook.nodes.map((n) => ({
      ...n,
      type: "play",
    }));

    const laidOut = autoLayoutTree(baseNodes, activePlaybook.edges);

    setRawNodes(laidOut);
    setEdges(makeEdges(activePlaybook.edges));
    setSelectedNode(null);
    // Başlanğıcda bütün node-ları görünür et
    const allNodeIds = activePlaybook.nodes.map((n) => n.id);
    setVisibleIds(new Set(allNodeIds));
  }, [activeTab, activePlaybook]);

  const onNodesChange = useCallback(
    (changes) => setRawNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onNodeClick = useCallback((_, node) => {
    setSelectedNode(node);
    // Node-a kliklədikdə yalnız o node-un subtree-sini göstər
    if (!activePlaybook || !activePlaybook.edges) return;
    
    // Seçilmiş node + onun bütün child node-larını tap
    const subtreeIds = new Set([node.id]);
    const queue = [node.id];
    
    while (queue.length > 0) {
      const currentId = queue.shift();
      const outgoing = activePlaybook.edges.filter((e) => e.source === currentId);
      outgoing.forEach((e) => {
        if (!subtreeIds.has(e.target)) {
          subtreeIds.add(e.target);
          queue.push(e.target);
        }
      });
    }
    
    // Yalnız subtree node-larını görünür et
    setVisibleIds(subtreeIds);
  }, [activePlaybook]);

  const onPaneClick = () => {
    setSelectedNode(null);
    // Canvas-a kliklədikdə bütün node-ları yenidən görünür et
    if (activePlaybook && activePlaybook.nodes) {
      const allNodeIds = activePlaybook.nodes.map((n) => n.id);
      setVisibleIds(new Set(allNodeIds));
    }
  };

  const handleZoomToFit = () => {
    if (rfInstance) {
      rfInstance.fitView({ padding: 0.2, includeHiddenNodes: true });
    }
  };

  const handleAutoLayout = () => {
    if (!activePlaybook || !activePlaybook.nodes || !activePlaybook.edges) return;
    
    const baseNodes = activePlaybook.nodes.map((n) => ({
      ...n,
      type: "play",
    }));
    const laidOut = autoLayoutTree(baseNodes, activePlaybook.edges);
    setRawNodes(laidOut);
    setEdges(makeEdges(activePlaybook.edges));
    setSelectedNode(null);
    // Bütün node-ları görünür et
    const allNodeIds = activePlaybook.nodes.map((n) => n.id);
    setVisibleIds(new Set(allNodeIds));
    setTimeout(handleZoomToFit, 0);
  };

  const handleFocusNode = (nodeId) => {
    const node = rawNodes.find((n) => n.id === nodeId);
    if (!node) return;
    setSelectedNode(node);
    // Sidebar-dan kliklədikdə yalnız o node-un subtree-sini göstər
    if (activePlaybook && activePlaybook.edges) {
      // Seçilmiş node + onun bütün child node-larını tap
      const subtreeIds = new Set([nodeId]);
      const queue = [nodeId];
      
      while (queue.length > 0) {
        const currentId = queue.shift();
        const outgoing = activePlaybook.edges.filter((e) => e.source === currentId);
        outgoing.forEach((e) => {
          if (!subtreeIds.has(e.target)) {
            subtreeIds.add(e.target);
            queue.push(e.target);
          }
        });
      }
      
      // Yalnız subtree node-larını görünür et
      setVisibleIds(subtreeIds);
    }
    if (rfInstance) {
      const { x, y } = node.position;
      rfInstance.setCenter(x + (node.width || 0) / 2, y, { zoom: 1.2, duration: 400 });
    }
  };

  const getBranchTargets = (nodeId) => {
    const yes = subEdges.find(
      (e) => e.source === nodeId && (e.sourceHandle === "a" || e.label === "YES")
    );
    const no = subEdges.find(
      (e) => e.source === nodeId && (e.sourceHandle === "b" || e.label === "NO")
    );
    return { yes, no };
  };


  /* SUBTREE – yalnız görünən node-lar (visibleIds) - selectedNode yalnız highlight üçün */
  const { subNodes, subEdges } = useMemo(
    () => {
      // Yalnız visibleIds-də olan node-ları göstər
      const filteredNodes = rawNodes.filter((n) => visibleIds.has(n.id));
      const filteredEdges = edges.filter(
        (e) => visibleIds.has(e.source) && visibleIds.has(e.target)
      );
      // Bütün görünən node-ları göstər, selectedNode yalnız highlight üçün istifadə olunur
      return { subNodes: filteredNodes, subEdges: filteredEdges };
    },
    [rawNodes, edges, visibleIds]
  );

  /* HIGHLIGHT – seçilmiş node ilə bağlı olan node/edge-lər */
  const { relatedNodes, relatedEdges } = useMemo(
    () => getGraphRelations(selectedNode?.id, subNodes, subEdges),
    [selectedNode, subNodes, subEdges]
  );

  /* SEARCH + HIGHLIGHT bir yerdə */
  const nodes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return subNodes.map((n) => {
      const text =
        (n.data.title || "") +
        (n.data.subtitle || "") +
        (n.data.type || "") +
        (n.data.mitre?.id || "");

      const matches = term && text.toLowerCase().includes(term);
      const isRelated =
        !selectedNode || relatedNodes.size === 0 || relatedNodes.has(n.id);

      const opacity = matches ? 1 : isRelated ? 1 : 0.18;

      return {
        ...n,
        style: {
          ...(n.style || {}),
          opacity,
          transition: "opacity 0.2s ease, transform 0.2s ease",
        },
      };
    });
  }, [subNodes, search, selectedNode, relatedNodes]);

  const displayedEdges = useMemo(
    () =>
      subEdges.map((e) => {
        const isRelated =
          !selectedNode ||
          relatedEdges.size === 0 ||
          relatedEdges.has(e.id);

        return {
          ...e,
          style: {
            ...(e.style || {}),
            strokeOpacity: isRelated ? 1 : 0.15,
            strokeWidth: isRelated ? 3 : 1.5,
            transition: "stroke-width 0.2s ease, stroke-opacity 0.2s ease",
          },
        };
      }),
    [subEdges, selectedNode, relatedEdges]
  );

  const hasDetails = !!selectedNode;

  const handleReplacePlaybook = () =>
    alert("Demo: Replace Playbook (UI only)");
  const handleDeletePlaybook = () =>
    alert("Demo: Delete Playbook (no real data removed)");
  const handleVersionHistory = () =>
    alert("Demo: Version History (static)");
  const handleCommandRefs = () =>
    alert("Demo: Command References (link to runbook docs)");

  return (
    <div className="pb-page">
      {/* HEADER */}
      <div className="pb-header-bar">
        <div>
          <div className="pb-header-title">
            Ransomware Simulation &amp; Response Orchestrator
          </div>
          <div className="pb-header-sub">
            Incident Playbooks · Detection · Containment · Restore from backup
          </div>
        </div>

        <div className="pb-header-status">
          <span className="pb-status-dot" />
          <span>Playbook canvas ready</span>
        </div>
      </div>

      <div
        className={`pb-main-layout ${
          hasDetails ? "pb-has-details" : "pb-no-details"
        }`}
      >
        {/* SOL PANEL */}
        <aside className="pb-sidebar-left">
          <h3 className="pb-side-heading">Playbooks</h3>
          <p className="pb-side-text">
            Choose which section of the ransomware runbook to visualize.
          </p>

          <div className="pb-side-section">
            <div className="pb-side-label">Active playbook</div>
            <div className="pb-side-current">
              {activePlaybook.label}
            </div>
            <p className="pb-side-text">
              {activePlaybook.description}
            </p>
          </div>

          <div className="pb-side-section">
            <div className="pb-side-label">Playbook steps</div>
            <ul className="pb-side-list pb-step-list">
                {activePlaybook.nodes.map((n) => (
                  <li key={n.id}>
                    <button
                      className="pb-step-btn"
                      disabled={!visibleIds.has(n.id)}
                      onClick={() => handleFocusNode(n.id)}
                    >
                      <span className="pb-step-type">{n.data.type}</span>
                      <span className="pb-step-title">{n.data.title}</span>
                    </button>
                  </li>
                ))}
            </ul>
          </div>

          <div className="pb-side-section">
            <div className="pb-side-label">Demo tips</div>
            <ul className="pb-side-list">
              <li>
                Start with Detection to show how the simulator is caught.
              </li>
              <li>
                Switch to Prevention to explain isolation and backup restore.
              </li>
              <li>
                Finish with Incident Response to show the full workflow
                end to end.
              </li>
            </ul>
          </div>
        </aside>

        {/* MƏRKƏZ PANEL */}
        <section className="pb-center">
          {/* TOOLBAR */}
          <div className="pb-toolbar">
            <div className="pb-toolbar-left">
              <div className="pb-tabs">
                {Object.keys(playbooks).map((id) => (
                  <button
                    key={id}
                    className={`pb-tab ${
                      activeTab === id ? "pb-tab-active" : ""
                    }`}
                    onClick={() => setActiveTab(id)}
                  >
                    {playbooks[id].label}
                  </button>
                ))}
              </div>

              <button className="pb-btn" onClick={handleAutoLayout}>
                Auto layout
              </button>
              <button className="pb-btn" onClick={handleZoomToFit}>
                Zoom to fit
              </button>
            </div>

            <div className="pb-toolbar-right">
              <input
                className="pb-search"
                placeholder="Search node or MITRE ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <div className="pb-menu-wrapper">
                <button
                  className="pb-menu-trigger"
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  ⋮
                </button>
                {menuOpen && (
                  <div className="pb-menu">
                    <button onClick={handleReplacePlaybook}>
                      Replace Playbook
                    </button>
                    <button onClick={handleDeletePlaybook}>
                      Delete Playbook
                    </button>
                    <button onClick={handleVersionHistory}>
                      Version History
                    </button>
                    <button onClick={handleCommandRefs}>
                      Command References
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* FLOW CANVAS */}
          <div className="pb-flow-wrapper">
            <ReactFlow
              nodes={nodes}
              edges={displayedEdges}
              fitView
              nodeTypes={nodeTypes}
              onInit={setRfInstance}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
            >
              <Background gap={22} size={1} color="#334155" />
              <MiniMap
                pannable
                zoomable
                className="pb-minimap"
                maskColor="rgba(15,23,42,0.96)"
              />
              <Controls className="pb-controls" />
            </ReactFlow>
          </div>

          <div className="pb-flow-hint">
            Flow direction: horizontal IR tree · click any node to focus only
            its branch.
          </div>
        </section>

        {/* SAĞ PANEL */}
        {hasDetails && (
          <aside className="pb-sidebar-right">
            <h3 className="pb-side-heading">Node details</h3>

            <div className="pb-node-detail-type">
              {selectedNode.data.type}
            </div>
            <div className="pb-node-detail-title">
              {selectedNode.data.title}
            </div>
            {selectedNode.data.subtitle && (
              <div className="pb-node-detail-sub">
                {selectedNode.data.subtitle}
              </div>
            )}

            {selectedNode.data.mitre && (
              <div className="pb-info-block">
                <div className="pb-info-label">MITRE ATT&amp;CK</div>
                <div className="pb-info-value">
                  {selectedNode.data.mitre.id} ·{" "}
                  {selectedNode.data.mitre.technique}
                </div>
                <p className="pb-info-desc">
                  {selectedNode.data.mitre.description}
                </p>
              </div>
            )}

            <div className="pb-info-block">
              <div className="pb-info-label">Expected outcome</div>
              <p className="pb-info-desc">
                {selectedNode.data.expected || "—"}
              </p>
            </div>

            {selectedNode.data.actions && (
              <div className="pb-info-block">
                <div className="pb-info-label">Recommended SOC actions</div>
                <ul className="pb-info-list">
                  {selectedNode.data.actions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            {selectedNode.data.type === "Decision" && (
              <div className="pb-info-block">
                <div className="pb-info-label">Branch</div>
                <div className="pb-branch-actions">
                  {getBranchTargets(selectedNode.id).yes && (
                    <button
                      className="pb-branch-btn pb-branch-yes"
                      onClick={() => {
                        const yesTarget = getBranchTargets(selectedNode.id).yes.target;
                        handleFocusNode(yesTarget);
                      }}
                    >
                      Go YES path
                    </button>
                  )}
                  {getBranchTargets(selectedNode.id).no && (
                    <button
                      className="pb-branch-btn pb-branch-no"
                      onClick={() => {
                        const noTarget = getBranchTargets(selectedNode.id).no.target;
                        handleFocusNode(noTarget);
                      }}
                    >
                      Go NO path
                    </button>
                  )}
                </div>
              </div>
            )}

            {selectedNode.data.steps && selectedNode.data.steps.length > 0 && (
              <div className="pb-info-block">
                <div className="pb-info-label">Case steps</div>
                <ol className="pb-info-steps">
                  {selectedNode.data.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            )}

            {selectedNode.data.type !== "Decision" && (
              <div className="pb-info-block">
                <div className="pb-info-label">Progress</div>
                <button
                  className="pb-branch-btn"
                  onClick={() => {
                    if (activePlaybook && activePlaybook.edges) {
                      const outgoing = activePlaybook.edges.filter((e) => e.source === selectedNode.id);
                      if (outgoing.length > 0) {
                        const firstChild = outgoing[0]?.target;
                        if (firstChild) handleFocusNode(firstChild);
                      }
                    }
                  }}
                >
                  Complete step & continue
                </button>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
