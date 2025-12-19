<p align="center">
  <img src="/src/assets/ransomguard-logo.jpeg" alt="RansomGuard" width="80%">
</p>

<h2 align="center">RansomGuard</h2>

<p align="center">
  <b>Lab-Safe Ransomware Simulation & SOC Response Platform</b><br>
  Hackathon Group-9 | Nine Inch Nails — Offensive & Defensive Cybersecurity
</p>

<p align="center">
A controlled ransomware behavior simulation platform for SOC training, detection engineering, and incident response practice in isolated lab environments.
</p>

---

## 1. Purpose & Scope

RansomGuard is an **educational and research-focused platform** designed to simulate ransomware-like behavior **without using real malware**.

The project enables security teams, students, and researchers to **practice the full ransomware incident lifecycle**, including:

- Detection
- Investigation
- Containment
- Forensics
- Recovery

All actions are **controlled, reversible, and safe for laboratory environments**.

This project is intended **strictly for learning and defensive research purposes**.

---

## 2. Project Overview

RansomGuard bridges **offensive simulation** with **defensive SOC operations**, allowing blue teams to work with realistic telemetry and workflows while maintaining strict safety boundaries.

Core objectives:

- Simulate ransomware behavior in a controlled manner
- Generate realistic logs and alerts
- Detect activity using SIEM (Splunk)
- Visualize incidents through a SOC-style dashboard
- Practice DFIR evidence collection and recovery workflows

---

## 3. High-Level Architecture

<p align="center">
  <img src="/src/assets/Gemini_Generated_Image_f0xbenf0xbenf0xb.png" alt="High-Level Architecture" width="85%">
</p>

**Architecture Components**

- Victim Agents (Windows / Linux)
- Central Backend Orchestrator
- Splunk SIEM
- Web-based SOC Dashboard
- Backup & Recovery Engine
- Optional Advanced Analysis Components

---

## 4. Key Capabilities

### 4.1 Ransomware Simulation Engine

- Windows and Linux victim agents
- Safe encryption and decryption logic
- Targeted folder execution
- Realistic file-operation patterns
- Backup-aware execution flow

No persistence, no lateral movement, and no data exfiltration is performed.

---

### 4.2 Detection & Visibility

- Native Splunk SIEM integration
- Real-time log ingestion
- Saved search–based detections
- Alert severity classification
- Incident timeline correlation
- Raw event inspection

---

### 4.3 Response & DFIR Workflow

- Simulated containment actions
- Memory dump collection (simulation)
- Forensic artifact gathering
- Evidence packaging for analysis
- One-click recovery from backups

---

### 4.4 AI-Assisted Analysis

- Alert summarization
- Contextual explanations of events
- Suggested response playbooks
- Analyst decision support

---

## 5. Guided Usage Flow (How to Use RansomGuard)

This section describes the **recommended end-to-end workflow**.

### Step 1: Environment Preparation

- Deploy isolated lab VMs (VMware or VirtualBox recommended)
- One VM for Splunk
- One or more victim endpoints (Windows/Linux)
- One machine for dashboard & backend

---

### Step 2: Start Victim Agents

Each victim endpoint runs an agent that:

- Sends heartbeat data
- Generates file-operation logs
- Communicates with the backend orchestrator

---

### Step 3: Launch Backend Orchestrator

The backend coordinates:

- Simulation execution
- Backup creation
- Communication with Splunk
- Dashboard API requests

---

### Step 4: Open SOC Dashboard

From the dashboard, analysts can:

- Monitor endpoints
- View logs and alerts
- Launch simulations
- Collect evidence
- Restore data
- Review incident timelines

---

### Step 5: Execute Ransomware Simulation

From the dashboard:

1. Select a victim endpoint
2. Choose a target folder
3. Start encryption simulation

The system will:

- Create backups
- Simulate file encryption
- Generate telemetry
- Trigger SIEM detections

---

### Step 6: Detection & Investigation

- Splunk alert is generated
- Dashboard displays alert details
- Raw logs and timeline are reviewed
- AI assistant provides contextual analysis

---

### Step 7: Response & Recovery

- Simulated containment actions are executed
- Forensic artifacts are collected
- Backups are restored
- Incident timeline is reviewed end-to-end

---

## 6. Quick Start

### Prerequisites

- Node.js 16+
- Python 3.8+
- npm or yarn
- Splunk Enterprise or Splunk Cloud (lab instance)

---

### Clone Repository

```bash
git clone https://github.com/SecureTech-Team/Group-9.git
cd Group-9
Install Dependencies
bash
Copy code
npm install
Environment Configuration
bash
Copy code
cp .env.example .env
Configure .env:

env
Copy code
# SPLUNK
SPLUNK_HOST=https://splunk_ip:8089
SPLUNK_USER=admin
SPLUNK_PASS=admin
RANSOM_INDEX=ransom
ALERT_SAVEDSEARCH=alert

# VICTIM AGENTS
VICTIM_IP_WINDOWS=192.168.30.186
VICTIM_IP_LINUX=192.168.30.191
VICTIM_PORT=5001

# AI
GEMINI_API_KEY=your_api_key_here
Start Victim Agent
bash
Copy code
cd victim
node agent.js
Start Backend
bash
Copy code
node server.js
Backend runs on http://localhost:5000

Start Dashboard
bash
Copy code
npm start
Dashboard runs on http://localhost:3000

7. Example Splunk Detection Rule
spl
Copy code
index=ransom sourcetype="ransom:fileops"
| stats count by host, file_extension
| where count > 100
| eval severity=if(count>500,"Critical","High")
8. Backup & Recovery Architecture
Local Backup Engine
Automatic backup before encryption

ZIP-based archives

Timestamped versions

Integrity verification

One-click restore

Optional Azure Backup Integration
sql
Copy code
Victim Folder
   → Local Backup
   → Backend Orchestrator
   → Azure Blob Storage
Supported (simulation mode):

Azure Blob Storage

Azure Backup Vault

This demonstrates offsite recovery and immutable backup concepts.

9. Advanced Analysis (Optional)
RansomGuard includes an optional kernel-mode monitoring component for advanced DFIR research.

Capabilities:

File system activity monitoring

Process behavior visibility

Early-stage ransomware behavior analysis

Kernel-level telemetry

The driver is non-malicious and runs only in lab environments.

10. Learning Outcomes
SOC detection engineering

Incident response workflows

DFIR fundamentals

SIEM operations

Backup and recovery strategies

End-to-end ransomware defense lifecycle

11. Ethics & Usage Policy
Educational and research use only

Lab environments only

No real malware

No persistence or exploitation

No unauthorized usage

12. License
Educational & Research License
Attribution required
No commercial redistribution
No warranty