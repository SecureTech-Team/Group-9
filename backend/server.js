// server.js
require("dotenv").config(); // <-- .env-i yüklə

const express = require("express");
const axios = require("axios");
const https = require("https");
const cors = require("cors");
const { URLSearchParams } = require("url");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
app.use(cors());
app.use(express.json()); // JSON body üçün

// ====== SPLUNK KONFİQURASİYASI ======
const SPLUNK_HOST = "https://192.168.30.181:8089";
const SPLUNK_USER = "admin";
const SPLUNK_PASS = "securetech";

// Ransom index adın fərqlidirsə, burda dəyiş
const RANSOM_INDEX = "ransom";

// Splunk Alerts bölməsində yaratdığın saved search-in adı
const ALERT_SAVEDSEARCH = "alert";

// self-signed sertifikat üçün
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

// Splunk üçün hazır axios instance
const splunk = axios.create({
  baseURL: SPLUNK_HOST,
  auth: { username: SPLUNK_USER, password: SPLUNK_PASS },
  httpsAgent,
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
});

// ====== GEMINI AI MODEL DISCOVERY (auto seçmə) ======
let GEMINI_MODEL_NAME = null;

async function ensureGeminiModel() {
  if (GEMINI_MODEL_NAME) return GEMINI_MODEL_NAME;

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY tapılmadı (.env-də yoxdur)");
  }

  console.log(">> Gemini model list alınır...");

  const resp = await axios.get(
    `https://generativelanguage.googleapis.com/v1/models?key=${process.env.GEMINI_API_KEY}`
  );

  const models = resp.data.models || [];
  if (!models.length) {
    throw new Error("Heç bir Gemini modeli qaytarılmadı (ListModels boşdur).");
  }

  let chosen =
    models.find(
      (m) =>
        m.name.includes("gemini-1.5") &&
        (m.supportedGenerationMethods || []).includes("generateContent")
    ) ||
    models.find((m) =>
      (m.supportedGenerationMethods || []).includes("generateContent")
    ) ||
    models[0];

  GEMINI_MODEL_NAME = chosen.name; // məsələn: "models/gemini-1.5-pro"
  console.log(">> Selected Gemini model:", GEMINI_MODEL_NAME);
  return GEMINI_MODEL_NAME;
}

// ====== IN-MEMORY ENDPOINT STORE (Recent Activity üçün) ======
const ENDPOINTS_FILE = path.join(__dirname, "endpoints.json");
let endpoints = {};

// Server açılarkən fayldan yüklə
try {
  if (fs.existsSync(ENDPOINTS_FILE)) {
    const raw = fs.readFileSync(ENDPOINTS_FILE, "utf8");
    endpoints = JSON.parse(raw);
    console.log("Loaded endpoints from file:", Object.keys(endpoints).length);
  }
} catch (e) {
  console.error("Failed to load endpoints.json:", e.message);
  endpoints = {};
}

// Fayla yazmaq üçün helper
const saveEndpointsToFile = () => {
  try {
    fs.writeFile(ENDPOINTS_FILE, JSON.stringify(endpoints, null, 2), (err) => {
      if (err) console.error("Failed to save endpoints.json:", err.message);
    });
  } catch (e) {
    console.error("Error scheduling endpoints save:", e.message);
  }
};

// ====== ENDPOINT HEARTBEAT ======
app.post("/api/endpoint/heartbeat", (req, res) => {
  const { ip, hostname, os, status, agent } = req.body || {};

  if (!hostname) return res.status(400).json({ error: "hostname required" });

  const now = new Date().toISOString();

  console.log(">> HEARTBEAT:", { ip, hostname, os, status, agent, at: now });

  endpoints[hostname] = {
    ip: ip || "unknown",
    hostname,
    os: os || "Unknown OS",
    agent: agent || "unknown-agent",
    lastSeen: now,
    rawStatus: status || "Running",
  };

  saveEndpointsToFile();
  return res.json({ ok: true });
});

// Frontend üçün – bütün endpointləri qaytar
app.get("/api/endpoints", (req, res) => {
  const now = Date.now();
  const OFFLINE_THRESHOLD = 30; // saniyə

  const list = Object.values(endpoints)
    .map((ep) => {
      const diffSec = (now - new Date(ep.lastSeen).getTime()) / 1000;

      let status = "Running";
      if (diffSec > OFFLINE_THRESHOLD) status = "Offline";
      else if (ep.rawStatus) status = ep.rawStatus;

      return {
        ip: ep.ip,
        hostname: ep.hostname,
        os: ep.os,
        agent: ep.agent,
        lastSeen: ep.lastSeen,
        status,
      };
    })
    .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime());

  res.json(list);
});

// ====== Severity helpers (alerts üçün) ======
const severityCache = new Map();

function hashRaw(raw) {
  return crypto.createHash("sha1").update(String(raw || "")).digest("hex");
}

function inferSeverityFromRaw(raw) {
  const s = String(raw || "").toLowerCase();

  // CRITICAL
  if (
    s.includes("ransom") ||
    s.includes("encrypt") ||
    s.includes("mass file") ||
    s.includes("many files") ||
    s.includes("vssadmin delete shadows") ||
    s.includes("shadow copy") ||
    s.includes("wevtutil cl") ||
    s.includes("bcdedit") ||
    s.includes("cipher /w") ||
    s.includes("mimikatz")
  )
    return "Critical";

  // HIGH
  if (
    s.includes("abnormal file write") ||
    s.includes("psexec") ||
    s.includes("encodedcommand") ||
    s.includes("powershell") ||
    s.includes("rundll32") ||
    s.includes("wmic") ||
    s.includes("remote service") ||
    s.includes("lateral movement") ||
    s.includes("lsass")
  )
    return "High";

  // MEDIUM
  if (
    s.includes("failed login") ||
    s.includes("bruteforce") ||
    s.includes("account lockout") ||
    s.includes("new admin") ||
    s.includes("privilege") ||
    s.includes("service installed")
  )
    return "Medium";

  return "Low";
}

function inferTitleFromRaw(raw) {
  const s = String(raw || "");
  const oneLine = s.replace(/\s+/g, " ").trim();
  return oneLine.length > 80 ? oneLine.slice(0, 80) + "…" : oneLine || "Alert";
}

// ====== /api/logs (Splunk – All logs) ======
app.get("/api/logs", async (req, res) => {
  try {
    const { sourcetype, source, search, from, to } = req.query;

    let searchQuery = `search (index=* OR index=${RANSOM_INDEX})`;

    if (sourcetype && sourcetype !== "All") searchQuery += ` sourcetype="${sourcetype}"`;
    if (source && source !== "All") searchQuery += ` source="${source}"`;
    if (search && search.trim() !== "") searchQuery += ` ${search}`;

    searchQuery += ' | table _time host source sourcetype _raw | sort - _time | head 50000';

    const params = new URLSearchParams();
    params.append("search", searchQuery);
    params.append("output_mode", "json");

    if (from) params.append("earliest_time", from);
    if (to) params.append("latest_time", to);

    const response = await splunk.post("/services/search/jobs/export", params, {
      responseType: "text",
    });

    const text = (response.data || "").trim();
    if (!text) return res.json([]);

    const rawResults = text
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => JSON.parse(line).result);

    const logs = rawResults.map((item, idx) => ({
      id: idx + 1,
      time: item._time,
      host: item.host,
      source: item.source,
      sourcetype: item.sourcetype,
      raw: item._raw,
    }));

    res.json(logs);
  } catch (err) {
    console.error("Splunk API Error:", err?.response?.data || err.message);
    res.status(500).json({ error: "Splunk query failed" });
  }
});

// ====== /api/alerts (Splunk saved search nəticələri) ======
app.get("/api/alerts", async (req, res) => {
  try {
    const { from, to } = req.query;

    let fromDate = null;
    let toDate = null;

    if (from) {
      const d = new Date(from);
      if (!Number.isNaN(d.getTime())) fromDate = d;
    }
    if (to) {
      const d = new Date(to);
      if (!Number.isNaN(d.getTime())) toDate = d;
    }

    let searchQuery =
      `| savedsearch "${ALERT_SAVEDSEARCH}" ` +
      `| table _time host source sourcetype _raw ` +
      `| sort - _time | head 5000`;

    const params = new URLSearchParams();
    params.append("search", searchQuery);
    params.append("output_mode", "json");

    const response = await splunk.post("/services/search/jobs/export", params, {
      responseType: "text",
    });

    const text = (response.data || "").trim();
    if (!text) return res.json([]);

    const rawResults = text
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => JSON.parse(line).result);

    let alerts = rawResults.map((item, idx) => ({
      id: idx + 1,
      time: item._time,
      host: item.host,
      source: item.source,
      sourcetype: item.sourcetype,
      raw: item._raw,
    }));

    // time filter (savedsearch bəzən earliest/latest saymır)
    if (fromDate || toDate) {
      const fromMs = fromDate ? fromDate.getTime() : null;
      const toMs = toDate ? toDate.getTime() : null;

      alerts = alerts.filter((a) => {
        if (!a.time) return false;
        const t = new Date(a.time).getTime();
        if (Number.isNaN(t)) return false;
        if (fromMs !== null && t < fromMs) return false;
        if (toMs !== null && t > toMs) return false;
        return true;
      });
    }

    // ✅ Severity + title əlavə edirik
    alerts = alerts.map((a) => {
      const key = hashRaw(a.raw);
      let sev = severityCache.get(key);

      if (!sev) {
        sev = inferSeverityFromRaw(a.raw);
        severityCache.set(key, sev);
      }

      return {
        ...a,
        severity: sev,
        title: inferTitleFromRaw(a.raw),
      };
    });

    res.json(alerts);
  } catch (err) {
    console.error("Splunk ALERT API Error:", err?.response?.data || err.message);
    res.status(500).json({ error: "Splunk alert query failed" });
  }
});

// ====== AI ASSISTANT (Gemini REST, auto model) ======
app.post("/api/assistant", async (req, res) => {
  try {
    console.log("Gemini key present:", !!process.env.GEMINI_API_KEY);

    const { message, logContext } = req.body || {};

    let userText;
    if (logContext) {
      userText =
        `User question: ${message}\n\n` +
        `Selected log event (JSON):\n` +
        JSON.stringify(logContext, null, 2);
    } else {
      userText = message;
    }

    const prompt =
      "You are a SOC analyst assistant in a ransomware simulation lab. " +
      "You see Splunk logs, Windows performance counters and custom JSON logs " +
      "with fields like hash, entropy, size_change, event_type, diff_lines. " +
      "Explain what is happening, how suspicious it is, and give concrete " +
      "mitigation steps. Answer briefly with bullet points.\n\n" +
      userText;

    const modelName = await ensureGeminiModel();

    const resp = await axios.post(
      `https://generativelanguage.googleapis.com/v1/${modelName}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
      }
    );

    const replyText =
      resp.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Gemini boş cavab qaytardı.";

    res.json({ reply: replyText });
  } catch (err) {
    console.error("Gemini REST error:", err.response?.data || err.message);

    res.status(500).json({
      reply:
        "AI cavabında xəta oldu (Gemini REST). " +
        (err.response?.data?.error?.message || err.message || ""),
    });
  }
});

// Helper: qısa gözləmə üçün
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ====== /api/simulation/encrypt ======
app.post("/api/simulation/encrypt", async (req, res) => {
  try {
    const { targetIp, password, folder } = req.body || {};

    let targetBaseUrl = `http://${targetIp}:5001`;
    let usedIp = targetIp || "unknown";

    // ✅ real timeline üçün
    const timeline = [];
    const t0 = Date.now();

    const push = (event, delay = 0) => {
      if (delay > 0) {
        // Delay əlavə etmək üçün promise qaytarmırıq, sadəcə timeline-ə əlavə edirik
        const sec = Math.floor((Date.now() - t0) / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2, "0");
        const ss = String(sec % 60).padStart(2, "0");
        timeline.push({ time: `${mm}:${ss}`, event });
      } else {
        const sec = Math.floor((Date.now() - t0) / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2, "0");
        const ss = String(sec % 60).padStart(2, "0");
        timeline.push({ time: `${mm}:${ss}`, event });
      }
      console.log(`[${timeline[timeline.length-1].time}] ${event}`);
    };

    const targetFolder =
      folder || "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation";

    // 1-ci addım
    push("🔒 Encryption simulation started");
    await sleep(1000); // 1 saniyə gözlə

    // 2-ci addım
    push(`Target selected: ${usedIp}`);
    await sleep(500); // 0.5 saniyə gözlə

    // əvvəl remote yoxla
    try {
      push(`Checking victim agent: ${targetBaseUrl}/api/status`);
      await sleep(1000); // 1 saniyə gözlə
      
      const statusResponse = await axios.get(`${targetBaseUrl}/api/status`, { timeout: 8000 });
      push("✅ Victim agent is reachable");
      console.log("Victim status:", statusResponse.data);
      
    } catch (e) {
      push(`Victim unreachable on ${usedIp}. Falling back to localhost`);
      targetBaseUrl = "http://localhost:5001";
      usedIp = "localhost";
      await sleep(1500); // 1.5 saniyə gözlə

      try {
        push(`Checking victim agent: ${targetBaseUrl}/api/status`);
        await sleep(1000);
        await axios.get(`${targetBaseUrl}/api/status`, { timeout: 8000 });
        push("✅ Local agent is reachable");
      } catch (e2) {
        push("❌ No agent reachable (remote + localhost)");
        return res.json({
          success: false,
          error: `Cannot connect to victim (${targetIp})`,
          fallback: true,
          victimIp: usedIp,
          targetFolder,
          timeline,
        });
      }
    }

    // Encryption step
    try {
      push("Starting encryption step...");
      await sleep(2000); // 2 saniyə gözlə (bu real encryption vaxtını simulyasiya edir)
      
      const encryptResponse = await axios.post(
        `${targetBaseUrl}/api/ransomware/encrypt`,
        {
          password: password || "testpassword123",
          targetFolder,
        },
        { timeout: 30000 } // 30 saniyə timeout
      );

      // Victim agent-dən qayıdan məlumat
      const encCount = encryptResponse.data?.encryptedFiles ?? 0;
      console.log("Encryption response from victim:", encryptResponse.data);
      
      push(`✅ Encryption completed (${encCount} files encrypted)`);
      
      // Final gözləmə
      await sleep(500);
      
      return res.json({
        success: true,
        message: `Encryption completed on ${usedIp}`,
        victimIp: usedIp,
        targetFolder,
        encryptedFiles: encCount,
        timeline, // ✅ İndi zamanlar fərqli olacaq
      });
    } catch (errStep) {
      await sleep(1000);
      push(`❌ Encryption failed: ${errStep.message}`);
      return res.json({
        success: false,
        error: errStep.message,
        victimIp: usedIp,
        targetFolder,
        timeline,
      });
    }
  } catch (error) {
    console.error("❌ Outer error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      timeline: [{ time: "00:00", event: "❌ Server error in encrypt route" }],
    });
  }
});
// ====== /api/simulation/decrypt ======
app.post("/api/simulation/decrypt", async (req, res) => {
  try {
    const { targetIp, password, folder } = req.body || {};

    let targetBaseUrl = `http://${targetIp}:5001`;
    let usedIp = targetIp || "unknown";

    // ✅ real timeline üçün
    const timeline = [];
    const t0 = Date.now();

    const push = (event) => {
      const sec = Math.floor((Date.now() - t0) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, "0");
      const ss = String(sec % 60).padStart(2, "0");
      timeline.push({ time: `${mm}:${ss}`, event });
      console.log(`[${mm}:${ss}] ${event}`);
    };

    const targetFolder =
      folder || "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation";

    push("🔓 Decryption simulation started");
    await sleep(100);

    push(`Target selected: ${usedIp}`);
    await sleep(200);

    // əvvəl remote yoxla, alınmasa localhost fallback
    try {
      push(`Checking victim agent: ${targetBaseUrl}/api/status`);
      await sleep(300);
      await axios.get(`${targetBaseUrl}/api/status`, { timeout: 8000 });
      push("✅ Victim agent is reachable");
      await sleep(100);
    } catch (e) {
      push(`Victim unreachable on ${usedIp}. Falling back to localhost`);
      targetBaseUrl = "http://localhost:5001";
      usedIp = "localhost";
      await sleep(500);

      try {
        push(`Checking victim agent: ${targetBaseUrl}/api/status`);
        await sleep(300);
        await axios.get(`${targetBaseUrl}/api/status`, { timeout: 8000 });
        push("✅ Local agent is reachable");
        await sleep(100);
      } catch (e2) {
        push("❌ No agent reachable (remote + localhost)");
        return res.json({
          success: false,
          error: `Cannot connect to victim (${targetIp})`,
          fallback: true,
          victimIp: usedIp,
          targetFolder,
          timeline,
        });
      }
    }

    // Decryption step
    try {
      push("Starting decryption step...");
      await sleep(500);
      
      const decryptResponse = await axios.post(
        `${targetBaseUrl}/api/ransomware/decrypt`,
        {
          password: password || "testpassword123",
          targetFolder,
        },
        { timeout: 60000 }
      );

      await sleep(800); // Decryption prosesi üçün gözləmə
      const decCount = decryptResponse.data?.restoredFiles ?? 0;
      push(`✅ Decryption completed (${decCount} files restored)`);
      
      return res.json({
        success: true,
        message: `Decryption completed on ${usedIp}`,
        victimIp: usedIp,
        targetFolder,
        restoredFiles: decCount,
        timeline,
      });
    } catch (errStep) {
      await sleep(300);
      push(`❌ Decryption failed: ${errStep.message}`);
      return res.json({
        success: false,
        error: errStep.message,
        victimIp: usedIp,
        targetFolder,
        timeline,
      });
    }
  } catch (error) {
    console.error("❌ Outer error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      timeline: [{ time: "00:00", event: "❌ Server error in decrypt route" }],
    });
  }
});

// ====== /api/simulation/trigger (ORIJINAL) ======
app.post("/api/simulation/trigger", async (req, res) => {
  try {
    const { action, targetIp, password, folder } = req.body || {};

    let targetBaseUrl = `http://${targetIp}:5001`;
    let usedIp = targetIp || "unknown";

    // ✅ real timeline üçün
    const timeline = [];
    const t0 = Date.now();

    const push = (event) => {
      const sec = Math.floor((Date.now() - t0) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, "0");
      const ss = String(sec % 60).padStart(2, "0");
      timeline.push({ time: `${mm}:${ss}`, event });
    };

    const targetFolder =
      folder || "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation";

    push("Simulation started");
    push(`Target selected: ${usedIp}`);

    // əvvəl remote yoxla, alınmasa localhost fallback
    try {
      push(`Checking victim agent: ${targetBaseUrl}/api/status`);
      await axios.get(`${targetBaseUrl}/api/status`, { timeout: 8000 });
      push("Victim agent is reachable");
    } catch (e) {
      push(`Victim unreachable on ${usedIp}. Falling back to localhost`);
      targetBaseUrl = "http://localhost:5001";
      usedIp = "localhost";

      try {
        push(`Checking victim agent: ${targetBaseUrl}/api/status`);
        await axios.get(`${targetBaseUrl}/api/status`, { timeout: 8000 });
        push("Local agent is reachable");
      } catch (e2) {
        push("❌ No agent reachable (remote + localhost)");
        return res.json({
          success: false,
          error: `Cannot connect to victim (${targetIp})`,
          fallback: true,
          victimIp: usedIp,
          targetFolder,
          timeline,
        });
      }
    }

    // Encryption step
    try {
      push("Starting encryption step");
      const encryptResponse = await axios.post(
        `${targetBaseUrl}/api/ransomware/encrypt`,
        {
          password: password || "testpassword123",
          targetFolder,
        },
        { timeout: 60000 }
      );

      const encCount = encryptResponse.data?.encryptedFiles ?? 0;
      push(`Encryption completed (${encCount} files)`);

      // Decryption step
      push("Starting decryption step");
      const decryptResponse = await axios.post(
        `${targetBaseUrl}/api/ransomware/decrypt`,
        {
          password: password || "testpassword123",
          targetFolder,
        },
        { timeout: 60000 }
      );

      const decCount = decryptResponse.data?.restoredFiles ?? 0;
      push(`Decryption completed (${decCount} files)`);
      push("Incident closed");

      return res.json({
        success: true,
        message: `Simulation completed on ${usedIp}`,
        victimIp: usedIp,
        targetFolder,
        encryption: encryptResponse.data,
        decryption: decryptResponse.data,
        timeline, // ✅ əsas hissə budur
      });
    } catch (errStep) {
      push(`❌ Simulation step failed: ${errStep.message}`);
      return res.json({
        success: false,
        error: errStep.message,
        victimIp: usedIp,
        targetFolder,
        timeline, // ✅ fail olsa da real timeline qalsın
      });
    }
  } catch (error) {
    console.error("❌ Outer error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      timeline: [{ time: "00:00", event: "❌ Server error in trigger route" }],
    });
  }
});
// Root
app.get("/", (req, res) => {
  res.send("Splunk proxy server is running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
