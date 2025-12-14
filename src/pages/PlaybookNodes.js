// src/pages/PlaybookNodes.js

export const NODES_INCIDENT = [
  // 1. Preparation
  {
    id: "ir-prep",
    className: "pb-node pb-node-purple",
    data: {
      type: "Preparation",
      title: "Preparation",
      subtitle: "Build readiness",
      description: "Prepares SOC to detect, contain and recover from incidents. Ensure all necessary tools and policies are current and validated.",
      subSteps: [
        "Validate EDR coverage",
        "Confirm honey-file & mass-change rules",
        "Verify backup policy readiness"
      ],
      mitre: {
        id: "PREP",
        tactic: "Preparation",
        technique: "Readiness",
        class: "process",
      },
    }
  },

  // 2. Detection & Analysis
  {
    id: "ir-detect",
    className: "pb-node pb-node-blue",
    data: {
      type: "Detection",
      title: "Detection & Analysis",
      subtitle: "Alert Validation",
      description: "The phase of collecting logs, confirming the alert source, and determining whether the event is a true security incident.",
      subSteps: [
        "Validate ransomware alerts",
        "Build SIEM timeline",
        "Extract IOCs for investigation"
      ],
      mitre: {
        id: "TA0001",
        tactic: "Recon/Analysis",
        technique: "Alert Validation",
        class: "analysis",
      },
    }
  },

  // 2.5. DECISION POINT (Qərar Düyünü)
  {
    id: "d-q1",
    className: "pb-node pb-node-decision pb-node-orange",
    data: {
      type: "Decision", // PlayNode.js-də fərqli render üçün
      title: "Is this a True Positive?",
      subtitle: "Alert validation required.",
      description: "This is a critical checkpoint. Human confirmation is needed before proceeding to irreversible containment steps (isolation, blocking).",
      subSteps: [
        "Verify logs against baseline",
        "Get SOC approval for containment",
        "Run second opinion scan"
      ],
      mitre: {
        id: "D-Q",
        tactic: "Analysis",
        technique: "Decision Point",
        class: "analysis",
      },
    },
  },
  
  // 3. Containment
  {
    id: "ir-contain",
    className: "pb-node pb-node-orange",
    data: {
      type: "Containment",
      title: "Containment",
      subtitle: "Stop the bleeding",
      description: "Isolation prevents further lateral movement and command-and-control activity. The goal is to limit the scope of the incident.",
      subSteps: [
        "Isolate infected host",
        "Block malicious processes",
        "Prevent lateral movement"
      ],
      mitre: {
        id: "T1562",
        tactic: "Defense Evasion",
        technique: "Network Segmentation",
        class: "defense",
      },
    }
  },
  
  // 4. Eradication & Recovery
  {
    id: "ir-eradicate",
    className: "pb-node pb-node-green",
    data: {
      type: "Recovery",
      title: "Eradication & Recovery",
      subtitle: "Clean & Restore",
      description: "Ensures the system is clean and returns safely to operational state. This involves removing all attacker footholds and restoring data.",
      subSteps: [
        "Remove persistence & backdoors",
        "Re-deploy clean agent / remove malware",
        "Restore from verified backup"
      ],
      mitre: {
        id: "T1486",
        tactic: "Impact",
        technique: "Data Restoration",
        class: "recovery",
      },
    }
  },

  // 5. Post-Incident Activity
  {
    id: "ir-lessons",
    className: "pb-node pb-node-red",
    data: {
      type: "Closure",
      title: "Post-Incident Activity",
      subtitle: "Lessons Learned",
      description: "The final phase where the SOC updates defenses and rules to prevent future incidents. Full documentation is essential.",
      subSteps: [
        "Update SOC playbooks",
        "Improve detection rules",
        "Deliver post-incident briefing"
      ],
      mitre: {
        id: "LESSON",
        tactic: "Process",
        technique: "Post-Incident Review",
        class: "process",
      },
    }
  },
];

export const EDGES_INCIDENT = [
  { id: "i1", source: "ir-prep", target: "ir-detect" },
  { id: "i2", source: "ir-detect", target: "d-q1" },

  // Qərar nöqtəsindən ÇIXIŞLAR (sourceHandle ilə)
  { 
    id: "i3-yes", 
    source: "d-q1", 
    target: "ir-contain", 
    sourceHandle: "a", // YES Handle
    className: "edge-yes", 
    label: "YES" 
  },
  { 
    id: "i3-no", 
    source: "d-q1", 
    target: "ir-lessons", 
    sourceHandle: "b", // NO Handle (False Positive halında Lessons-a atlayır)
    className: "edge-no", 
    label: "NO" 
  },

  { id: "i4", source: "ir-contain", target: "ir-eradicate" },
  { id: "i5", source: "ir-eradicate", target: "ir-lessons" },
];