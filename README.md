RansomGuard — Ransomware Simulation & SOC Response Platform
🛡️ Nine Inch Nails | Offensive Cybersecurity & DFIR Research Group

A controlled ransomware behavior simulation platform for SOC training, detection engineering, and incident response orchestration in lab environments.

⚠️ LAB-ONLY | EDUCATIONAL USE
This tool simulates ransomware-like behavior safely for detection, response, and forensic training.
Not for production. Not for malicious use.

🎯 Project Vision
RansomGuard bridges offensive simulation with defensive response — allowing blue teams to safely practice ransomware detection, triage, containment, and recovery in a controlled lab.

🏗️ Core Architecture
text
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Victim Agent  │────▶│   Splunk SIEM   │◀────│  RansomGuard    │
│  (Win/Linux)    │     │  (Detection)    │     │   Dashboard     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
         │                       │                        │
         ▼                       ▼                        ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│ File Encryption │     │ Alert Generation│     │ Response        │
│ Simulation      │     │ & Correlation   │     │ Orchestration   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
✨ Key Features
🔐 Simulation Engine
Multi-OS Support: Windows & Linux victim agents

Safe Encryption: Lab-safe file encryption/decryption with recoverable keys

Realistic TTPs: Mimics ransomware behavior (file ops, extensions, etc.)

Controlled Execution: Full control over simulation scope & impact

🚨 Detection & Visibility
Splunk Integration: Real-time log ingestion & alert correlation

Live Dashboard: SOC-style interface with logs, alerts, endpoints

Custom Detection Rules: Saved searches for ransomware patterns

Timeline Visualization: Incident timeline with event correlation

🛡️ Response Orchestration
Containment Actions: Isolate victim (lab simulation)

Restore Workflow: One-click backup restoration

Forensic Artifacts: Memory dumps, logs, process lists

Evidence Collection: DFIR-ready artifact packages

🤖 AI-Assisted Analysis
Gemini AI Integration: Alert summarization & context

Playbook Suggestions: Next-step recommendations

Pattern Recognition: Anomaly detection assistance

🚀 Quick Start
1. Prerequisites
bash
# Core
Node.js 16+ | Python 3.8+ | npm/yarn
# Splunk (lab instance)
Splunk Enterprise/Cloud with API access
# Network
Lab VMs: Backend + Victim(s)
2. Installation
bash
# Clone repository
git clone https://github.com/nine-inch-nails/ransomguard.git
cd ransomguard

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your lab details
3. Victim Setup
bash
# Windows Victim (192.168.30.186)
node victim/agent.js

# Linux Victim (192.168.30.191)
node victim/agent.js
4. Start Services
bash
# Backend (Orchestrator)
node server.js
# Running on http://localhost:5000

# Frontend (Dashboard)
npm start
# Running on http://localhost:3000
⚙️ Configuration
Environment Variables (.env)
env
# ========== SPLUNK ==========
SPLUNK_HOST=https://192.168.30.181:8089
SPLUNK_USER=admin
SPLUNK_PASS=securetech
RANSOM_INDEX=ransom
ALERT_SAVEDSEARCH=alert

# ========== VICTIM AGENTS ==========
VICTIM_IP_WINDOWS=192.168.30.186
VICTIM_IP_LINUX=192.168.30.191
VICTIM_PORT=5001

# ========== AI ASSISTANT ==========
GEMINI_API_KEY=your_gemini_key_here
Splunk Configuration
Create index: ransom

Configure data inputs for victim logs

Create saved search: alert with detection rules

Enable REST API access

📊 Dashboard Modules
1. 📋 Logs View
Real-time log streaming from Splunk

Filter by source, sourcetype, time range

Search across all indexed events

Export logs for analysis

2. 🚨 Alerts View
Triggered alerts from Splunk saved searches

Severity classification (Critical/High/Medium/Low)

Expand to view raw event data

AI analysis of alert context

3. 🖥️ Endpoints View
Live victim agent status

System information & health

Last seen timestamps

Quick action buttons

4. ⚡ Simulation Control
Select victim (Windows/Linux)

Target folder specification

Encryption/Decryption triggers

Backup management

Memory dump collection

5. 🕒 Incident Timeline
Live event stream during simulation

Color-coded event types

Chronological order

Export timeline for reports

🧪 Demo Scenario
Phase 1: Baseline (Normal Operations)
Show normal logs in dashboard

Demonstrate clean endpoint status

Verify Splunk connectivity

Phase 2: Attack Simulation
bash
# From dashboard:
1. Select Windows victim
2. Set target: C:\Users\Lab\Documents\Test
3. Enable auto-backup
4. Click "Encrypt Folder"
Phase 3: Detection
Watch alerts trigger in real-time

Show Splunk correlation rules firing

Demonstrate alert expansion & analysis

Use AI assistant for context

Phase 4: Response
bash
# Containment (Simulated)
1. Isolate victim network (lab action)
2. Collect memory dumps
3. Gather forensic artifacts

# Recovery
1. Select backup from list
2. Restore to original location
3. Verify file recovery
Phase 5: Post-Incident
Show restored state

Review timeline for lessons learned

Export investigation package

Generate after-action report

🔧 Technical Details
Victim Agent Features
Safe Encryption: AES via Python cryptography

Backup System: Zip archives with metadata

Logging: JSON & text logs with rotation

Memory Dumps: Simulated for forensic practice

Health Checks: Status endpoint for monitoring

Detection Patterns (Splunk)
splunk
# Example detection rule
index=ransom sourcetype="ransom:fileops"
| stats count by host, file_extension
| where count > 100
| eval severity=if(count>500, "Critical", "High")
API Endpoints
text
GET    /api/logs                # Splunk logs
GET    /api/alerts              # Splunk alerts
GET    /api/endpoints           # Victim status
POST   /api/victim/encrypt      # Trigger encryption
POST   /api/victim/decrypt      # Trigger decryption
POST   /api/victim/backup       # Create backup
POST   /api/assistant           # AI analysis
🛡️ Safety & Ethics
Lab-Only Guarantees
✅ No real malware used

✅ No persistence mechanisms

✅ No lateral movement

✅ No data exfiltration

✅ All actions reversible

Containment Measures
Isolated lab network required

Victim VMs should be snapshotted

No internet access from victim

Regular backup verification

Use Policy
text
PERMITTED:
- Security training & education
- SOC team skill development
- Detection engineering research
- Incident response practice

PROHIBITED:
- Production environments
- Unauthorized systems
- Malicious intent
- Testing without consent
📈 Learning Outcomes
For Blue Teams
Ransomware detection pattern recognition

Incident timeline reconstruction

Forensic evidence collection

Response playbook execution

Communication during incidents

For Red Teams
Understanding defensive visibility

Detection avoidance techniques

Response time measurement

Forensic artifact awareness

For Students
End-to-end cyber incident lifecycle

SIEM operations & alert tuning

Scripting for automation

Report writing & documentation

🤝 Team: Nine Inch Nails
Research Focus: Offensive-Defensive Cybersecurity Integration

Team Members:

Sanan Nasibov (Project Lead)

[Team Member 2]

[Team Member 3]

[Team Member 4]

Specialties:

Ransomware Behavior Analysis

Detection Engineering

Incident Response Orchestration

Security Tool Development

📚 Documentation
Full Installation Guide

Splunk Configuration

API Reference

Demo Scripts

Troubleshooting

🆘 Support & Issues
For Lab Issues:

Check network connectivity

Verify Splunk API access

Confirm victim agent is running

Review application logs

Reporting Bugs:

bash
# Include in report:
1. RansomGuard version
2. OS & Node.js version
3. Error logs
4. Steps to reproduce
Feature Requests:
Submit via GitHub Issues with "enhancement" label

📄 License
Educational & Research License

Free for academic & lab use

No commercial redistribution

Attribution required

No warranty provided

See LICENSE for details

🌟 Acknowledgments
Splunk for SIEM platform

Google Gemini for AI assistance

Open Source Community for dependencies

Cybersecurity Educators for inspiration


Remember: This tool is for building defenders.
With great power comes great responsibility.
Stay ethical. Stay legal. Stay safe. 🛡️

RansomGuard v2.0 | Nine Inch Nails © 2024 | Lab-Safe Ransomware Simulation Platform