<p align="center">
  <img src="/src/assets/ransomguard-logo.jpeg" alt="RansomGuard Banner" width="85%">
</p>

<h1 align="center">RansomGuard</h1>
<p align="center">
Lab-Safe Ransomware Simulation & SOC Response Platform<br>
Hackathon Group-9 | Nine Inch Nails
</p>

<hr>

<h2>Overview</h2>
<p>
RansomGuard is a controlled and educational ransomware behavior simulation platform designed for
Security Operations Center (SOC) training, detection engineering, and incident response practice
within isolated lab environments.
</p>

<p>
The project focuses exclusively on defensive cybersecurity operations and does not include real
malware or harmful techniques.
</p>

<hr>

<h2>Project Scope</h2>
<ul>
  <li>Safe simulation of ransomware-like file encryption behavior</li>
  <li>SIEM-based detection using Splunk</li>
  <li>Centralized SOC-style monitoring and alerting</li>
  <li>Incident investigation, response, and recovery workflows</li>
  <li>DFIR artifact collection for analysis and reporting</li>
</ul>

<hr>

<h2>High-Level Architecture</h2>
<p align="center">
  <img src="/src/assets/Gemini_Generated_Image_f0xbenf0xbenf0xb.png" width="85%">
</p>

<hr>

<h2>Key Features</h2>

<h3>Ransomware Simulation</h3>
<ul>
  <li>Windows and Linux endpoint agents</li>
  <li>Lab-safe file encryption and decryption</li>
  <li>Realistic file system activity patterns</li>
  <li>Targeted folder-based execution</li>
  <li>Backup-aware simulation flow</li>
</ul>

<h3>Detection and Visibility</h3>
<ul>
  <li>Splunk SIEM integration</li>
  <li>Real-time log collection and alerting</li>
  <li>SOC-style web dashboard</li>
  <li>Saved search–based detections</li>
  <li>Incident timeline visualization</li>
</ul>

<h3>Incident Response and DFIR</h3>
<ul>
  <li>Analyst-driven response actions</li>
  <li>One-click restore from backups</li>
  <li>Forensic artifact collection</li>
  <li>Memory dump simulation</li>
  <li>Evidence packaging for investigation</li>
</ul>

<hr>

<h2>Quick Start Guide</h2>

<h3>Prerequisites</h3>
<ul>
  <li>Node.js 16+</li>
  <li>Python 3.8+</li>
  <li>npm or yarn</li>
  <li>Splunk Enterprise or Splunk Cloud (lab instance)</li>
</ul>

<p><b>Recommendation:</b> Use VMware or VirtualBox with isolated lab virtual machines.</p>

<h3>Clone the Repository</h3>


git clone https://github.com/SecureTech-Team/Group-9.git
cd Group-9
<h3>Install Dependencies</h3>
bash
Copy code
npm install
<h3>Environment Configuration</h3>
bash
Copy code
cp .env.example .env
Edit the <code>.env</code> file according to your lab setup:

env
Copy code
SPLUNK_HOST=https://splunk_ip:8089
SPLUNK_USER=admin
SPLUNK_PASS=admin
RANSOM_INDEX=ransom
ALERT_SAVEDSEARCH=alert

VICTIM_IP_WINDOWS=192.168.30.186
VICTIM_IP_LINUX=192.168.30.191
VICTIM_PORT=5001

GEMINI_API_KEY=your_api_key_here
<h3>Victim Agent Setup</h3>
<b>Windows or Linux Endpoint</b>

bash
Copy code
cd victim
node agent.js
The agent will begin sending heartbeat and log data to the backend.

<h3>Start Backend (Orchestrator)</h3>
bash
Copy code
node server.js
Backend service runs on:

arduino
Copy code
http://localhost:5000
<h3>Start Frontend Dashboard</h3>
bash
Copy code
npm start
Dashboard is available at:

arduino
Copy code
http://localhost:3000
<hr> <h2>Detection Example (Splunk)</h2>
spl
Copy code
index=ransom sourcetype="ransom:fileops"
| stats count by host, file_extension
| where count > 100
| eval severity=if(count>500,"Critical","High")
<hr> <h2>Backup and Recovery</h2> <p> RansomGuard automatically creates safe backups before any encryption simulation begins. Backups are managed centrally and can optionally be forwarded to cloud storage for offsite recovery scenarios. </p> <p align="center"> <img src="/src/assets/Gemini_Generated_Image_gfl0bkgfl0bkgfl0 (1).png" width="85%"> </p> <hr> <h2>Safety and Ethics</h2> <ul> <li>No real malware is used</li> <li>No persistence or lateral movement</li> <li>No data exfiltration</li> <li>All actions are reversible</li> <li>Lab-only and educational use</li> </ul> <hr> <h2>License</h2> <p> Educational and Research License<br> Free for academic and lab use<br> Attribution required<br> No commercial redistribution </p> <hr> <p align="center"> <b>RansomGuard is built to train defenders, not attackers.</b> </p> 