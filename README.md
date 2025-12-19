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

##  Purpose & Scope

RansomGuard is an **educational and research-focused platform** that simulates
ransomware-like behavior **without using real malware**.

The platform enables defenders to practice the **complete ransomware incident lifecycle**
inside a safe and fully isolated laboratory environment:

- Detection  
- Investigation  
- Containment  
- Digital Forensics  
- Recovery  

All actions are controlled, reversible, and strictly intended for **lab usage only**.

---

## 2. Project Overview

RansomGuard bridges **offensive simulation** with **defensive SOC operations** by
combining controlled ransomware behavior with SIEM-based detection and response workflows.

The project demonstrates how modern SOC teams detect, analyze, and recover from
ransomware incidents using **real-world tools, architectures, and analyst workflows**.

---

## 3. High-Level Architecture

<p align="center">
  <img src="/src/assets/Gemini_Generated_Image_f0xbenf0xbenf0xb.png" alt="High-Level Architecture" width="85%">
</p>

### Core Components

- Victim Agents (Windows / Linux)
- Backend Orchestrator (Node.js / Express)
- Splunk SIEM
- Web-Based SOC Dashboard (React)
- Backup & Recovery Engine
- Optional AI & Advanced Analysis Components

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
- Memory dump collection (lab-safe)  
- Forensic artifact gathering  
- Evidence packaging  
- One-click recovery from backups  

---

### 4.4 AI-Assisted Analysis (Optional)

- Alert summarization  
- Contextual explanations  
- Suggested response playbooks  
- Analyst decision support  

---

## 5. Guided Setup & Run Flow (Step-by-Step)

This section explains **exactly what to run, in which order, and why**.

---

### Step 1 — Lab Topology

Minimum recommended setup:

| Role | Description |
|---|---|
| Splunk Server | Log ingestion and detection |
| Victim Endpoint | Simulation target (Windows/Linux) |
| Control Node | Backend & dashboard |

All systems must be on the **same isolated lab network**.

---

### Step 2 — Start Splunk (First)

Splunk **must be running before any other component**.

1. Start Splunk Enterprise or Splunk Cloud  
2. Verify access:
   - Web UI: `http://<splunk_ip>:8000`
   - Management API: `https://<splunk_ip>:8089`
3. Create or verify index:

---

### Step 3 — Clone Repository

On the **Control Node**:

```bash
git clone https://github.com/SecureTech-Team/Group-9.git
cd Group-9
```
### Step 4 — Install Dependencies
```bash
npm install
```
```bash
If you encounter dependency errors, run instead:

npm install --legacy-peer-deps
```

### Step 5 — Configure Environment Variables
```bash
cp .env.example .env
```

Edit .env:

# SPLUNK
```bash
SPLUNK_HOST=https://<splunk_ip>:8089
SPLUNK_USER=admin
SPLUNK_PASS=admin
RANSOM_INDEX=ransom
ALERT_SAVEDSEARCH=alert
```
# VICTIM AGENTS
```bash
VICTIM_IP_WINDOWS=<windows_victim_ip>
VICTIM_IP_LINUX=<linux_victim_ip>
VICTIM_PORT=5001
```
# AI (OPTIONAL)
```bash
GEMINI_API_KEY=<your_api_key>
```
### Step 5 — Start Victim Agent

On each victim endpoint:
```bash
node agent.js
```

The agent:

Sends heartbeat telemetry

Generates baseline logs

Enables simulation control

### Step 6 — Verify Telemetry in Splunk

In Splunk Search:

Confirm heartbeat logs

Confirm host visibility

This ensures agent health and connectivity.

### Step 7 — Start Backend Orchestrator

On the Control Node:

```bash

node server.js
```

Backend API runs on:

http://localhost:5000


The backend:

Coordinates simulations

Communicates with Splunk

Manages backups & recovery

Serves data to the frontend
## Frontend Dashboard — SOC Analyst Interface

The frontend dashboard is the primary SOC analyst interface.

### Start the Frontend

```bash
npm start
```
Access the Dashboard

http://localhost:3000
Default Login Credentials
```bash
Username: admin
Password: admin123
```

## Kernel-Mode Driver — Process & File System Control

RansomGuard includes an **optional kernel-mode driver component** designed for
advanced monitoring and research-oriented DFIR scenarios.

This component is implemented using a **Windows File System Minifilter Driver**
and operates strictly in **lab-only environments**.

---

### Purpose of the Kernel Driver

The kernel-mode driver provides **low-level visibility and control** over system
activities that are typically targeted or abused by ransomware.

Specifically, the driver is responsible for:

- Monitoring file system operations (create, write, rename, delete)
- Tracking process creation and termination
- Grouping related processes using internal identifiers
- Detecting abnormal or high-frequency file modification patterns
- Supporting early-stage ransomware behavior analysis

---

### Process Management & Tracking

The driver maintains internal structures to manage and correlate processes:

- **Process IDs (PIDs)** are tracked as they are created and terminated
- Related processes can be grouped under shared identifiers
- Process relationships are preserved to understand ransomware execution chains
- This enables correlation between:
  - Parent and child processes
  - File system activity and originating processes

---

### File System Monitoring

Using the Windows minifilter framework, the driver intercepts file system events such as:

- File creation and modification
- Rapid bulk file changes
- Suspicious rename or extension changes
- Directory-level activity patterns

These events can be forwarded to user-mode components for logging, analysis,
and visualization within the SOC dashboard.

---

### Integration with RansomGuard

The kernel driver is designed to work alongside:

- User-mode victim agents
- Backend orchestrator
- SIEM and logging pipeline
- SOC dashboard visualization

It **does not execute encryption**, does **not deploy malware**, and does **not persist**
outside the lab environment.

---

### Safety & Scope

- Lab environments only
- Educational and research use
- No persistence mechanisms
- No exploitation or privilege escalation
- Fully controlled and removable

> The kernel-mode driver is optional and intended for **advanced DFIR research,
behavioral detection experiments, and academic demonstrations**.

### Dashboard Capabilities
- Endpoint monitoring

- Log & alert analysis

- Simulation control

- Incident timelines

- Backup & restore actions

### Running the Ransomware Simulation
- From the dashboard:

- Select a victim endpoint

- Choose a target folder:

```bash
C:\Users\Lab\Documents\Test
```
- Start encryption simulation

- System behavior:

- Backup is created

- Encryption is simulated

- Logs are generated

- Detection is triggered

## Detection & Investigation
- Splunk alert fires

- Alert appears in dashboard

- Raw logs and timeline available

- AI assistant provides context (optional)

## Response & Recovery
- From the dashboard:

- Execute simulated containment

- Collect forensic artifacts

- Restore data from backups

- Review full incident timeline

#### Example Splunk Detection Rule


```bash
spl
index=ransom sourcetype="ransom:fileops"
| stats count by host, file_extension
| where count > 100
| eval severity=if(count>500,"Critical","High")
```
### Backup & Recovery Architecture

- Local Backup Engine

- Automatic pre-encryption backups

- Timestamped ZIP archives

- Integrity verification

- One-click restore

### Optional Cloud Backup (Azure Blob Storage)

Victim Folder
 → Local Backup
 → Backend Orchestrator
 → Azure Blob Storage
Simulates offsite ransomware recovery scenarios.

<h2>Advanced Analysis (Optional)</h2>
Optional kernel-mode monitoring component for DFIR research:

File system activity monitoring

Process behavior visibility

Early-stage ransomware indicators

Kernel-level telemetry

Lab environments only.

### Learning Outcomes

- SOC detection engineering

- Incident response workflows

- DFIR fundamentals

- SIEM operations

- Backup & recovery strategies

### Ethics & Usage Policy

- Educational and research use only

- Lab environments only

- No real malware


- No persistence or exploitation

- No unauthorized usage


### License
- Educational & Research License

- Attribution required

- No commercial redistribution

- No warranty

