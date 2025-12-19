<p align="center">
  <img src="/src/assets/ransomguard-logo.jpeg" alt="RansomGuard" width="80%">
</p>

<h2 align="center">RansomGuard</h2>

<p align="center">
  <b>Lab-Safe Ransomware Simulation & SOC Response Platform</b><br>
  Hackathon Group-9 | Nine Inch Nails — Offensive & Defensive Cybersecurity
</p>

<p align="center">
A controlled ransomware behavior simulation platform designed for SOC training,
detection engineering, and incident response practice in isolated lab environments.
</p>

---

## 1. Purpose & Scope

RansomGuard is an **educational and research-focused platform** that simulates
ransomware-like behavior **without using real malware**.

The platform enables defenders to practice the **full ransomware incident lifecycle**
in a controlled lab environment, including:

- Detection
- Investigation
- Containment
- Forensics
- Recovery

All actions are safe, reversible, and strictly limited to laboratory usage.

---

## 2. Project Overview

RansomGuard bridges **offensive simulation** with **defensive SOC operations** by
combining controlled attack behavior with SIEM-based detection and response workflows.

Primary goals:

- Simulate ransomware behavior safely
- Generate realistic telemetry
- Detect activity using Splunk SIEM
- Visualize incidents via a SOC-style dashboard
- Practice DFIR workflows end-to-end

---

## 3. High-Level Architecture

<p align="center">
  <img src="/src/assets/Gemini_Generated_Image_f0xbenf0xbenf0xb.png" alt="High-Level Architecture" width="85%">
</p>

**Core Components**

- Victim Agents (Windows / Linux)
- Backend Orchestrator
- Splunk SIEM
- Web-Based SOC Dashboard
- Backup & Recovery Engine
- Optional Advanced Analysis Components

---

## 4. Key Capabilities

### 4.1 Ransomware Simulation Engine

- Windows and Linux victim agents
- Lab-safe encryption and decryption
- Targeted folder execution
- Realistic file operation patterns
- Backup-aware simulation flow

---

### 4.2 Detection & Visibility

- Native Splunk SIEM integration
- Real-time log ingestion
- Saved-search-based detections
- Incident timeline correlation
- Raw event inspection

---

### 4.3 Response & DFIR

- Simulated containment actions
- Memory dump collection (simulation)
- Forensic artifact gathering
- Evidence packaging
- One-click recovery from backups

---

### 4.4 AI-Assisted Analysis

- Alert summarization
- Contextual explanations
- Response playbook suggestions
- Analyst decision support

---

## 5. Guided Setup & Run Flow (Step-by-Step)

This section explains **exactly what to run, in which order, and why**.

---

### Step 0 — Lab Topology

Minimum recommended setup:

| Role | Description |
|---|---|
| Splunk Server | Log ingestion and detection |
| Victim Endpoint | Simulation target (Windows/Linux) |
| Control Node | Backend and dashboard |

All systems must be on the same isolated lab network.

---

### Step 1 — Start Splunk (First)

1. Start Splunk Enterprise or Cloud
2. Verify access:
   - Web: `http://<splunk_ip>:8000`
   - Management: `https://<splunk_ip>:8089`
3. Create or confirm index:
ransom

yaml
Copy code

Splunk must be running before any other component.

---

### Step 2 — Configure Environment

On the **Control Node**:

cp .env.example .env
Edit .env:

env
Copy code
SPLUNK_HOST=https://<splunk_ip>:8089
SPLUNK_USER=admin
SPLUNK_PASS=admin

VICTIM_IP_WINDOWS=<victim_ip>
VICTIM_IP_LINUX=<victim_ip>
VICTIM_PORT=5001

GEMINI_API_KEY=<optional>
Step 3 — Start Victim Agent
On each victim endpoint:

bash
Copy code
cd victim
node agent.js
The agent begins sending heartbeat and baseline telemetry.

Step 4 — Verify Telemetry
In Splunk:

Confirm heartbeat logs

Confirm host visibility

This validates connectivity and agent health.

Step 5 — Start Backend Orchestrator
On the Control Node:

bash
Copy code
node server.js
Backend API runs on http://localhost:5000.

Step 6 — Start Dashboard
bash
Copy code
npm start
Access the dashboard:

arduino
Copy code
http://localhost:3000
Step 7 — Baseline Validation
Before simulation:

Endpoints show healthy state

No active alerts

Logs are flowing normally

Step 8 — Execute Ransomware Simulation
From the dashboard:

Select a victim endpoint

Choose a target folder
Example:

makefile
Copy code
C:\Users\Lab\Documents\Test
Start encryption simulation

System behavior:

Backup creation

Encryption simulation

Telemetry generation

Detection trigger

Step 9 — Detection & Investigation
Splunk alert fires

Alert appears in dashboard

Raw events and timeline are available

AI context (optional)

Step 10 — Response & Recovery
Execute simulated containment

Collect forensic artifacts

Restore files from backup

Review incident timeline

Step 11 — Reset & Reuse
The environment can be reset and reused for additional scenarios.

6. Quick Start Summary (Run Order)
markdown
Copy code
1. Start Splunk
2. Configure .env
3. Run victim agent
4. Run backend server
5. Run frontend dashboard
6. Launch simulation from UI
7. Example Splunk Detection Rule
spl
Copy code
index=ransom sourcetype="ransom:fileops"
| stats count by host, file_extension
| where count > 100
| eval severity=if(count>500,"Critical","High")
8. Backup & Recovery Architecture
Local Backup Engine
Automatic pre-encryption backups

Timestamped ZIP archives

Integrity verification

One-click restore

Optional Azure Backup Integration
sql
Copy code
Victim Folder
 → Local Backup
 → Backend Orchestrator
 → Azure Blob Storage
Used to simulate offsite ransomware recovery scenarios.

9. Advanced Analysis (Optional)
Optional kernel-mode monitoring component for DFIR research:

File system activity monitoring

Process behavior visibility

Early-stage ransomware indicators

Kernel-level telemetry

Runs only in lab VMs and can be safely unloaded.

10. Learning Outcomes
SOC detection engineering

Incident response workflows

DFIR fundamentals

SIEM operations

Backup and recovery strategies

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

RansomGuard is built to train defenders — not attackers.