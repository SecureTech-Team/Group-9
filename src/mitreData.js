export const MITRE_TACTICS = [
  { id: "TA0001", name: "Initial Access" },
  { id: "TA0002", name: "Execution" },
  { id: "TA0003", name: "Persistence" },
  { id: "TA0004", name: "Privilege Escalation" },
  { id: "TA0005", name: "Defense Evasion" },
  { id: "TA0006", name: "Credential Access" },
  { id: "TA0007", name: "Discovery" },
  { id: "TA0008", name: "Lateral Movement" },
  { id: "TA0009", name: "Collection" },
  { id: "TA0010", name: "Exfiltration" },
  { id: "TA0011", name: "Command and Control" },
  { id: "TA0040", name: "Impact" }
];

export const MITRE_TECHNIQUES = {
  "TA0001": [
    { id: "T1190", name: "Exploit Public-Facing Application" },
    { id: "T1078", name: "Valid Accounts" }
  ],
  "TA0002": [
    { id: "T1059", name: "Command Execution" },
    { id: "T1204", name: "User Execution" }
  ],
  "TA0003": [
    { id: "T1547", name: "Boot or Logon Autostart Execution" }
  ],
  "TA0008": [
    { id: "T1021", name: "Remote Services" }
  ],
  "TA0040": [
    { id: "T1486", name: "Data Encrypted for Impact" }
  ]
};
