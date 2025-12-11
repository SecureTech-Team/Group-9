// src/pages/playbookNodes.js

export const NODES = [
  {
    id: "detect-url",
    type: "play",
    position: { x: 0, y: 0 },
    className: "pb-node pb-node-purple",
    data: {
      title: "Extract URL",
      description: "Parses suspicious alerts to extract URLs.",
      mitre: {
        tactic: "Reconnaissance (TA0043)",
        technique: "Phishing (T1566)",
        class: "initial",
        details:
          "Threat actors commonly deliver malicious content via phishing URLs.",
      },
      outcome: "URL extracted and forwarded.",
      actions: [
        "Send URL to reputation engine",
        "Extract domain and path",
        "Perform sandbox analysis",
      ],
    },
  },

  {
    id: "extract-ip",
    type: "play",
    position: { x: 260, y: 0 },
    className: "pb-node pb-node-green",
    data: {
      title: "Extract IPs",
      description: "Pulls internal and external IPs from logs.",
      mitre: {
        tactic: "Discovery (TA0007)",
        technique: "IP Discovery (T1033)",
        class: "discovery",
        details: "Attackers try to identify host addressing.",
      },
      outcome: "Clean IP list produced.",
      actions: ["Classify internal vs external", "Check threat intel"],
    },
  },

  {
    id: "dedupe",
    type: "play",
    position: { x: 520, y: 0 },
    className: "pb-node pb-node-orange",
    data: {
      title: "Dedupe Data",
      description: "Removes repeated values from extraction stage.",
      mitre: {
        tactic: "Defense Evasion (TA0005)",
        technique: "Obfuscated/Encrypted Data (T1027)",
        class: "defense",
        details: "Attackers may mask repetitive data patterns.",
      },
      outcome: "Unique list prepared.",
      actions: ["Normalize fields", "Forward to enrichment pipeline"],
    },
  },

  {
    id: "analysis",
    type: "play",
    position: { x: 780, y: 0 },
    className: "pb-node pb-node-purple",
    data: {
      title: "Root Cause Analysis",
      subtitle: "How did it start?",
      description: "Identify initial access vector and attacker path.",
      mitre: {
        tactic: "Execution (TA0002)",
        technique: "Command Execution (T1059)",
        class: "execution",
        details: "Investigates parent/child process chain to trace root cause.",
      },
      outcome: "Initial access path discovered.",
      actions: ["Review forensic logs", "Identify compromised accounts"],
    },
  },
];

export const EDGES = [
  { id: "edge-1", source: "detect-url", target: "extract-ip", animated: true },
  { id: "edge-2", source: "extract-ip", target: "dedupe", animated: true },
  { id: "edge-3", source: "dedupe", target: "analysis", animated: true },
];
