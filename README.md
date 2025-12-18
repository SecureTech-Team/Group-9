<p align="center">
  <img src="/src/assets/ransomguard-logo.jpeg" alt="RansomGuard Banner" width="90%">
</p>

🛡️ RansomGuard
Lab-Safe Ransomware Simulation & SOC Response Platform

Hackathon Group-9 | Nine Inch Nails — Offensive & Defensive Cybersecurity

A controlled, educational ransomware behavior simulation platform designed for SOC training, detection engineering, and incident response practice in isolated lab environments.

⚠️ LAB-ONLY & EDUCATIONAL USE
This project does NOT contain real malware and must never be used in production or unauthorized systems.

🎯 Project Overview

RansomGuard bridges offensive simulation with defensive SOC operations, allowing blue teams to:

Simulate ransomware behavior safely

Detect activity via SIEM (Splunk)

Analyze alerts and timelines

Execute response & recovery workflows

Practice DFIR evidence collection

All actions are controlled, reversible, and lab-safe.

🏗️ High-Level Architecture
┌───────────────┐        ┌───────────────┐        ┌───────────────┐
│ Victim Agent  │ ───▶   │  Splunk SIEM  │  ◀───  │ RansomGuard   │
│ (Win / Linux) │        │ (Detection)   │        │ Dashboard     │
└───────────────┘        └───────────────┘        └───────────────┘
        │                        │                         │
        ▼                        ▼                         ▼
┌───────────────┐        ┌───────────────┐        ┌───────────────┐
│ File Ops &    │        │ Alerts &      │        │ Response &    │
│ Encryption    │        │ Correlation   │        │ Orchestration │
└───────────────┘        └───────────────┘        └───────────────┘

✨ Key Features
🔐 Ransomware Simulation

Windows & Linux victim agents

Lab-safe encryption & decryption

Realistic file-operation behavior

Targeted folder execution

Backup-aware simulation

🚨 Detection & Visibility

Splunk SIEM integration

Real-time logs & alerts

SOC-style dashboard

Saved search–based detections

Incident timeline visualization

🛡️ Response & DFIR

Simulated containment actions

One-click restore from backups

Forensic artifacts collection

Memory dump simulation

Evidence packaging for analysis

🤖 AI Assistance

Alert summarization

Contextual explanations

Response playbook suggestions

Analyst decision support

🚀 Quick Start (Beginner-Friendly)
1️⃣ Prerequisites

Make sure these are installed:

Node.js 16+

Python 3.8+

npm or yarn

Splunk Enterprise / Cloud (lab instance)

💡 Recommended: Use VMware / VirtualBox with isolated lab VMs.

2️⃣ Clone the Repository
git clone https://github.com/SecureTech-Team/Group-9.git
cd Group-9

3️⃣ Install Dependencies
npm install

4️⃣ Environment Configuration

Copy example config:

cp .env.example .env


Edit .env with your lab IPs:

# ===== SPLUNK =====
SPLUNK_HOST=https://splunk_ip:8089
SPLUNK_USER=admin
SPLUNK_PASS=admin
RANSOM_INDEX=index
ALERT_SAVEDSEARCH=alert

# ===== VICTIM AGENTS =====
VICTIM_IP_WINDOWS=windows_ip
VICTIM_IP_LINUX=linux_ip
VICTIM_PORT=5001

# ===== AI ASSISTANT =====
GEMINI_API_KEY=your_api_key_here

5️⃣ Victim Agent Setup
🪟 Windows Victim
cd victim
node agent.js

🐧 Linux Victim
cd victim
node agent.js


✔️ Agent will start sending logs & heartbeat data.

6️⃣ Start Backend (Orchestrator)
node server.js


Backend runs on:

http://localhost:5000

7️⃣ Start Frontend Dashboard
npm start


Dashboard runs on:

http://localhost:3000

📊 Dashboard Modules
📋 Logs

Live Splunk log stream

Filtering by source & time

Raw event inspection

🚨 Alerts

Splunk saved search alerts

Severity classification

Expandable raw logs

AI-assisted analysis

🖥️ Endpoints

Victim agent status

OS & system metadata

Last-seen timestamps

⚡ Simulation Control

Select Windows / Linux victim

Choose target folder

Encrypt / Decrypt actions

Backup creation & restore

Memory dump collection

🕒 Incident Timeline

Real-time correlated events

Chronological view

Exportable for reports

🧪 Demo Scenario (Hackathon Ready)
Phase 1 – Baseline

Show clean logs

All endpoints healthy

No alerts

Phase 2 – Attack Simulation

From dashboard:

Select Windows victim

Target folder:

C:\Users\Lab\Documents\Test
Advanced Analysis Capabilities (Optional)
🧠 Kernel-Mode Driver (Lab-Only)

RansomGuard includes an optional kernel-mode monitoring component designed for advanced ransomware behavior analysis in isolated lab environments.

⚠️ This driver is NOT malicious and does NOT perform exploitation.
It is used strictly for visibility and forensic analysis.

Capabilities

File system activity monitoring (IRP-based)

Process behavior visibility (file open / rename / write patterns)

Early-stage ransomware behavior observation

Kernel-level telemetry for DFIR research

Use Cases

Detect ransomware-like behavior before user-mode alerts

Analyze low-level file encryption patterns

Train SOC analysts on pre-encryption indicators

Support advanced detection engineering research

Safety Notes

Driver runs only in lab VMs

No persistence or stealth techniques

Can be safely unloaded at any time

VM snapshot recommended before testing

💾 Backup & Recovery Architecture
🔁 Local Backup Engine

Before any encryption simulation begins, RansomGuard automatically creates safe, recoverable backups of target folders.

Backup features:

ZIP-based archives with metadata

Timestamped versions

Integrity verification

One-click restore from dashboard

☁️ Azure Backup Integration (Optional)

RansomGuard supports forwarding backups to Microsoft Azure for offsite ransomware recovery simulation.

This simulates enterprise-grade backup strategies used in real-world SOC & IR environments.

Azure Backup Flow
Victim Folder
   ↓
Local Backup (ZIP)
   ↓
Backend Orchestrator
   ↓
Azure Blob Storage

Supported Azure Services

Azure Blob Storage

Azure Backup Vault (simulation mode)

Secure access via SAS tokens or Managed Identity (lab)

Benefits

Demonstrates offsite immutable backups

Simulates real ransomware recovery scenarios

Teaches best practices for disaster recovery

Adds realism to SOC tabletop & hands-on labs

Example Use Case

Ransomware encrypts local files

Local backups deleted (simulated)

Azure backup used for full recovery

Enable Auto-Backup

Click Encrypt Folder

Phase 3 – Detection

Splunk alert fires

Dashboard shows alert

Expand raw events

AI explains context

Phase 4 – Response

Simulated containment

Collect memory dump

Gather forensic artifacts

Phase 5 – Recovery

Select backup

Restore original files

Verify recovery

Review timeline

🔎 Example Detection Rule (Splunk)
index=ransom sourcetype="ransom:fileops"
| stats count by host, file_extension
| where count > 100
| eval severity=if(count>500,"Critical","High")

🛡️ Safety & Ethics

✅ No real malware
✅ No persistence
✅ No lateral movement
✅ No data exfiltration
✅ Fully reversible actions

❌ Never use in production
❌ Never use without consent

📈 Learning Outcomes
Blue Teams

Ransomware detection tuning

Incident triage & response

Timeline reconstruction

DFIR artifact handling

Red Teams

Defensive visibility insight

Detection engineering awareness

Students

End-to-end incident lifecycle

SIEM operations

SOC workflows

Professional reporting

🤝 Team – Nine Inch Nails

Sanan- Cyber Security Engineer (Blue Team)
Hamid- Cyber Security Engineer (Blue Team)
Gunel- Incident Response Team  (Blue Team)
Nazila- SOC analyst (Blue Team)
Tural- Red Team (Pentester)
Mehriban- Red Team (Pentester)

Focus Areas

Ransomware behavior analysis

Detection engineering

Incident response automation

Security tooling

📄 License

Educational & Research License

Free for academic & lab use

Attribution required

No commercial redistribution

No warranty

🌟 Final Note

RansomGuard is built to train defenders — not attackers.
Practice ethically. Stay legal. Stay safe. 🛡️