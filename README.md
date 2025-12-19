<p align="center">
  <img src="/src/assets/ransomguard-logo.jpeg" alt="RansomGuard Banner" width="85%">
</p>

<h2 align="center">🛡️ RansomGuard</h2>

<p align="center">
  <b>Lab-Safe Ransomware Simulation & SOC Response Platform</b><br>
  Hackathon Group-9 | Nine Inch Nails — Offensive & Defensive Cybersecurity
</p>

<p align="center">
  <i>A controlled, educational ransomware behavior simulation platform designed for SOC training, detection engineering, and incident response practice in isolated lab environments.</i>
</p>

<hr>

<h3>⚠️ LAB-ONLY & EDUCATIONAL USE</h3>
<p>
This project does NOT contain real malware and must never be used in production or unauthorized systems.
</p>

<h3>🎯 Project Overview</h3>
<p>
RansomGuard bridges offensive simulation with defensive SOC operations, allowing blue teams to:
</p>

<ul>
  <li>✅ Simulate ransomware behavior safely</li>
  <li>✅ Detect activity via SIEM (Splunk)</li>
  <li>✅ Analyze alerts and timelines</li>
  <li>✅ Execute response & recovery workflows</li>
  <li>✅ Practice DFIR evidence collection</li>
</ul>

<p>All actions are controlled, reversible, and lab-safe.</p>

<h3>🏗️ High-Level Architecture</h3>

<!-- YALNIZ 1 ARXİTEKTURA ŞƏKİL SAXLANILIR -->
<p align="center">
  <img src="/src/assets/Gemini_Generated_Image_f0xbenf0xbenf0xb.png" alt="High-Level Architecture" width="85%">
</p>

<!-- QALAN ŞƏKİLLƏRİ GİZLƏT (İSTƏYƏN AÇIR) -->
<details>
  <summary><b>More diagrams / images</b></summary>
  <br>
  <p align="center">
    <img src="/src/assets/Gemini_Generated_Image_gfl0bkgfl0bkgfl0 (1).png" alt="Backup & Recovery Architecture" width="85%">
  </p>
</details>

<h3>✨ Key Features</h3>

<h4>🔐 Ransomware Simulation</h4>
<ul>
  <li>Windows & Linux victim agents</li>
  <li>Lab-safe encryption & decryption</li>
  <li>Realistic file-operation behavior</li>
  <li>Targeted folder execution</li>
  <li>Backup-aware simulation</li>
</ul>

<h4>🚨 Detection & Visibility</h4>
<ul>
  <li>Splunk SIEM integration</li>
  <li>Real-time logs & alerts</li>
  <li>SOC-style dashboard</li>
  <li>Saved search–based detections</li>
  <li>Incident timeline visualization</li>
</ul>

<h4>🛡️ Response & DFIR</h4>
<ul>
  <li>Simulated containment actions</li>
  <li>One-click restore from backups</li>
  <li>Forensic artifacts collection</li>
  <li>Memory dump simulation</li>
  <li>Evidence packaging for analysis</li>
</ul>

<h4>🤖 AI Assistance</h4>
<ul>
  <li>Alert summarization</li>
  <li>Contextual explanations</li>
  <li>Response playbook suggestions</li>
  <li>Analyst decision support</li>
</ul>

<h3>🚀 Quick Start (Beginner-Friendly)</h3>

<h4>1️⃣ Prerequisites</h4>
<ul>
  <li>Node.js 16+</li>
  <li>Python 3.8+</li>
  <li>npm or yarn</li>
  <li>Splunk Enterprise / Cloud (lab instance)</li>
</ul>

<p><b>Recommended:</b> Use VMware / VirtualBox with isolated lab VMs.</p>

<h4>2️⃣ Clone the Repository</h4>

```bash
git clone https://github.com/SecureTech-Team/Group-9.git
cd Group-9
<h4>3️⃣ Install Dependencies</h4>
bash
Copy code
npm install
<h4>4️⃣ Environment Configuration</h4>
bash
Copy code
cp .env.example .env
Edit <code>.env</code> with your lab IPs:

env
Copy code
# ===== SPLUNK =====
SPLUNK_HOST=https://splunk_ip:8089
SPLUNK_USER=admin
SPLUNK_PASS=admin
RANSOM_INDEX=ransom
ALERT_SAVEDSEARCH=alert

# ===== VICTIM AGENTS =====
VICTIM_IP_WINDOWS=192.168.30.186
VICTIM_IP_LINUX=192.168.30.191
VICTIM_PORT=5001

# ===== AI ASSISTANT =====
GEMINI_API_KEY=your_api_key_here
<h4>5️⃣ Victim Agent Setup</h4>
<b>🪟 Windows Victim</b>

bash
Copy code
cd victim
node agent.js
<b>🐧 Linux Victim</b>

bash
Copy code
cd victim
node agent.js
<p>✔️ Agent will start sending logs & heartbeat data.</p> <h4>6️⃣ Start Backend (Orchestrator)</h4>
bash
Copy code
node server.js
Backend runs on: <code>http://localhost:5000</code>

<h4>7️⃣ Start Frontend Dashboard</h4>
bash
Copy code
npm start
Dashboard runs on: <code>http://localhost:3000</code>

<h3>📊 Dashboard Modules</h3> <ul> <li><b>📋 Logs</b> — Live Splunk log stream, filtering, raw inspection</li> <li><b>🚨 Alerts</b> — Saved search alerts, severity, raw logs, AI-assisted analysis</li> <li><b>🖥️ Endpoints</b> — Status, OS metadata, last-seen timestamps</li> <li><b>⚡ Simulation Control</b> — Victim selection, target folder, encrypt/decrypt, backup/restore, memory dump</li> <li><b>🕒 Incident Timeline</b> — Correlated events, chronological view, export</li> </ul> <h3>🧪 Demo Scenario (Hackathon Ready)</h3> <details> <summary><b>Show demo steps</b></summary> <br>
<b>Phase 1 – Baseline</b>

<ul> <li>Show clean logs</li> <li>All endpoints healthy</li> <li>No alerts</li> </ul>
<b>Phase 2 – Attack Simulation</b>

<p>From dashboard:</p> <ul> <li>Select Windows victim</li> <li>Target folder: <code>C:\Users\Lab\Documents\Test</code></li> <li>Click Encrypt</li> </ul>
<b>Observe:</b>

<ul> <li>File encryption simulation</li> <li>Backup creation</li> <li>Memory dump capture</li> </ul>
<b>Phase 3 – Detection</b>

<ul> <li>Splunk alert fires</li> <li>Dashboard shows alert</li> <li>Expand raw events</li> <li>AI explains context</li> </ul>
<b>Phase 4 – Response</b>

<ul> <li>Simulated containment</li> <li>Collect memory dump</li> <li>Gather forensic artifacts</li> </ul>
<b>Phase 5 – Recovery</b>

<ul> <li>Select backup</li> <li>Restore original files</li> <li>Verify recovery</li> <li>Review timeline</li> </ul> </details> <h3>🔎 Example Detection Rule (Splunk)</h3>
spl
Copy code
index=ransom sourcetype="ransom:fileops" 
| stats count by host, file_extension 
| where count > 100 
| eval severity=if(count>500,"Critical","High")
<h3>🛡️ Safety & Ethics</h3>
<b>✅ What We Do</b>


<ul> <li>No real malware</li> <li>No persistence</li> <li>No lateral movement</li> <li>No data exfiltration</li> <li>Fully reversible actions</li> </ul>
<b>❌ What We Never Do</b>

<ul> <li>Never use in production</li> <li>Never use without consent</li> <li>Never distribute as offensive tool</li> </ul> <h3>📈 Learning Outcomes</h3> <ul> <li><b>Blue Teams</b> — Detection tuning, triage/response, timeline, DFIR handling</li> <li><b>Red Teams</b> — Defensive visibility insight, detection engineering awareness</li> <li><b>Students</b> — End-to-end incident lifecycle, SIEM operations, reporting</li> </ul> <h3>🧠 Advanced Analysis Capabilities (Optional)</h3> <p> RansomGuard includes an optional kernel-mode monitoring component designed for advanced ransomware behavior analysis in isolated lab environments. </p> <p><b>⚠️</b> This driver is NOT malicious and does NOT perform exploitation. It is used strictly for visibility and forensic analysis.</p>
<b>Capabilities</b>

<ul> <li>File system activity monitoring (IRP-based)</li> <li>Process behavior visibility</li> <li>Early-stage ransomware behavior observation</li> <li>Kernel-level telemetry for DFIR research</li> </ul>
<b>Use Cases</b>

<ul> <li>Detect ransomware-like behavior before user-mode alerts</li> <li>Analyze low-level file encryption patterns</li> <li>Train SOC analysts on pre-encryption indicators</li> <li>Support advanced detection engineering research</li> </ul>
<b>Safety Notes</b>

<ul> <li>Driver runs only in lab VMs</li> <li>No persistence or stealth techniques</li> <li>Can be safely unloaded at any time</li> <li>VM snapshot recommended before testing</li> </ul> <h3>💾 Backup & Recovery Architecture</h3> <h4>🔁 Local Backup Engine</h4> <p> Before any encryption simulation begins, RansomGuard automatically creates safe, recoverable backups of target folders. </p> <ul> <li>ZIP-based archives with metadata</li> <li>Timestamped versions</li> <li>Integrity verification</li> <li>One-click restore from dashboard</li> </ul> <h4>☁️ Azure Backup Integration (Optional)</h4> <p> RansomGuard supports forwarding backups to Microsoft Azure for offsite ransomware recovery simulation. </p> <pre> Victim Folder → Local Backup (ZIP) → Backend Orchestrator → Azure Blob Storage </pre> <p><b>Supported Azure Services:</b></p> <ul> <li>Azure Blob Storage</li> <li>Azure Backup Vault (simulation mode)</li> <li>Secure access via SAS tokens or Managed Identity (lab)</li> </ul> <p><b>Benefits:</b></p> <ul> <li>Demonstrates offsite immutable backups</li> <li>Simulates real ransomware recovery scenarios</li> <li>Teaches best practices for disaster recovery</li> <li>Adds realism to SOC tabletop & hands-on labs</li> </ul> <p><b>Example Use Case:</b></p> <ul> <li>Ransomware encrypts local files</li> <li>Local backups deleted (simulated)</li> <li>Azure backup used for full recovery</li> </ul> <h3>📄 License</h3> <ul> <li>Educational & Research License</li> <li>Free for academic & lab use</li> <li>Attribution required</li> <li>No commercial redistribution</li> <li>No warranty</li> </ul> <hr> <p><b>🌟 Final Note</b><br> RansomGuard is built to train defenders — not attackers.<br> Practice ethically. Stay legal. Stay safe. 🛡️ </p> ```