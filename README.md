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

The platform allows defenders to practice the **complete ransomware incident lifecycle**
inside a safe laboratory environment:

- Detection
- Investigation
- Containment
- Forensics
- Recovery

All actions are controlled, reversible, and designed strictly for lab usage.

---

## 2. Project Overview

RansomGuard bridges **offensive simulation** with **defensive SOC operations** by
combining controlled ransomware behavior with SIEM-based detection and response workflows.

The project demonstrates how modern SOC teams detect, analyze, and recover from
ransomware incidents using real-world tools and processes.

---

## 3. High-Level Architecture

<p align="center">
  <img src="/src/assets/Gemini_Generated_Image_f0xbenf0xbenf0xb.png" alt="High-Level Architecture" width="85%">
</p>

### Core Components

- Victim Agents (Windows / Linux)
- Backend Orchestrator (Node.js)
- Splunk SIEM
- Web-Based SOC Dashboard (React)
- Backup & Recovery Engine
- Optional Advanced Analysis Components

---

## 4. Key Capabilities

### 4.1 Ransomware Simulation Engine

- Windows and Linux victim agents
- Lab-safe encryption and decryption
- Targeted folder execution
- Realistic file operation patterns
- Backup-aware simulation workflow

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
- Suggested response playbooks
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

Splunk must be running before any other component.

1. Start Splunk Enterprise or Splunk Cloud
2. Verify access:
   - Web: `http://<splunk_ip>:8000`
   - Management: `https://<splunk_ip>:8089`
3. Create or verify index:
ransom

yaml
Copy code

---

### Step 2 — Clone Repository

On the **Control Node**:

```bash
git clone https://github.com/SecureTech-Team/Group-9.git
cd Group-9
Step 3 — Install Dependencies
bash
Copy code
npm install
Step 4 — Configure Environment Variables
bash
Copy code
cp .env.example .env
Edit .env:

env
Copy code
# SPLUNK
SPLUNK_HOST=https://<splunk_ip>:8089
SPLUNK_USER=admin
SPLUNK_PASS=admin
RANSOM_INDEX=ransom
ALERT_SAVEDSEARCH=alert

# VICTIM AGENTS
VICTIM_IP_WINDOWS=<windows_victim_ip>
VICTIM_IP_LINUX=<linux_victim_ip>
VICTIM_PORT=5001

# AI (OPTIONAL)
GEMINI_API_KEY=<your_api_key>
Step 5 — Start Victim Agent
On each victim endpoint:

bash
Copy code
cd victim
node agent.js
The agent starts sending heartbeat and baseline telemetry to Splunk.

Step 6 — Verify Telemetry in Splunk
In Splunk Search:

Confirm heartbeat logs

Confirm host visibility

This ensures connectivity and agent health.

Step 7 — Start Backend Orchestrator
On the Control Node:

bash
Copy code
node server.js
The backend API runs on:

arduino
Copy code
http://localhost:5000
The backend:

Coordinates simulations

Communicates with Splunk

Manages backups and recovery

Serves data to the frontend

6. Frontend Dashboard — SOC Analyst Interface
The frontend dashboard is the primary SOC analyst interface.

It provides centralized visibility and control over the entire platform.

What the Frontend Does
The dashboard allows analysts to:

View registered endpoints and health status

Monitor logs and alerts from Splunk

Launch ransomware simulations

Inspect raw events and timelines

Execute response actions

Restore files from backups

The frontend does not perform attacks directly.
All actions are executed by the backend orchestrator.

Start the Frontend Dashboard
From the project root directory:

bash
Copy code
npm start
This command:

Builds the frontend

Starts the development server

Connects the UI to backend APIs

Access the Dashboard
Open a browser and navigate to:

arduino
Copy code
http://localhost:3000
You should see:

Endpoint list

Logs module

Alerts module

Simulation controls

Common Frontend Issues
Issue	Cause	Fix
Empty UI	Backend not running	Start node server.js
No endpoints	Agent not running	Start node agent.js
Alerts missing	Splunk not running	Verify Splunk services

7. Running the Ransomware Simulation
From the dashboard:

Select a victim endpoint

Choose a target folder
Example:

makefile
Copy code
C:\Users\Lab\Documents\Test
Start encryption simulation

System behavior:

Backup is created

Encryption is simulated

Logs are generated

Detection is triggered

8. Detection & Investigation
Splunk alert fires

Alert appears in dashboard

Raw logs and timeline are available

AI assistant provides context (optional)

9. Response & Recovery
From the dashboard:

Execute simulated containment

Collect forensic artifacts

Restore data from backups

Review incident timeline

10. Example Splunk Detection Rule
spl
Copy code
index=ransom sourcetype="ransom:fileops"
| stats count by host, file_extension
| where count > 100
| eval severity=if(count>500,"Critical","High")
11. Backup & Recovery Architecture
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

12. Advanced Analysis (Optional)
Optional kernel-mode monitoring component for DFIR research:

File system activity monitoring

Process behavior visibility

Early-stage ransomware indicators

Kernel-level telemetry

Runs only in lab environments.

13. Learning Outcomes
SOC detection engineering

Incident response workflows

DFIR fundamentals

SIEM operations

Backup and recovery strategies

14. Ethics & Usage Policy
Educational and research use only

Lab environments only

No real malware

No persistence or exploitation

No unauthorized usage

15. License
Educational & Research License
Attribution required
No commercial redistribution
No warranty

