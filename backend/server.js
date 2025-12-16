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

// ====== ENV KONFİQURASİYASI ======
const VICTIM_IP_WINDOWS = process.env.VICTIM_IP_WINDOWS || "192.168.30.186";
const VICTIM_IP_LINUX = process.env.VICTIM_IP_LINUX || "192.168.30.191";
const VICTIM_PORT = process.env.VICTIM_PORT || 5001;

// Splunk konfiqurasiyası
const SPLUNK_HOST = process.env.SPLUNK_HOST;
const SPLUNK_USER = process.env.SPLUNK_USER;
const SPLUNK_PASS = process.env.SPLUNK_PASS;
const RANSOM_INDEX = process.env.RANSOM_INDEX || "ransom";

// ✅ köhnə (geri uyumluluk üçün qalır)
const ALERT_SAVEDSEARCH = process.env.ALERT_SAVEDSEARCH || "alert";

// ✅ yeni: çoxlu savedsearch adı (env-dən)
const ALERT_SAVEDSEARCHES = (process.env.ALERT_SAVEDSEARCHES || ALERT_SAVEDSEARCH)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();
app.use(cors());
app.use(express.json()); // JSON body üçün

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

// ====== VICTIM AGENT HELPERS ======

function getVictimBaseUrl(victimType) {
  const ip = victimType === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS;
  return `http://${ip}:${VICTIM_PORT}`;
}

async function checkVictimAgent(victimType) {
  try {
    const victimUrl = getVictimBaseUrl(victimType);
    const response = await axios.get(`${victimUrl}/api/status`, { timeout: 5000 });
    return {
      success: true,
      data: response.data,
      url: victimUrl,
      ip: victimType === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      victimType,
    };
  }
}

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
    fs.writeFileSync(ENDPOINTS_FILE, JSON.stringify(endpoints, null, 2));
  } catch (e) {
    console.error("Error saving endpoints.json:", e.message);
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

// ====== VICTIM AGENT PROXY ENDPOINTS ======

// Victim status endpoint
app.get("/api/victim/status", async (req, res) => {
  try {
    const { type = "windows" } = req.query;
    const result = await checkVictimAgent(type);

    if (result.success) {
      res.json({
        ...result.data,
        victimType: type,
        victimIp: result.ip,
        proxySuccess: true,
      });
    } else {
      res.status(500).json({
        success: false,
        error: `Cannot connect to ${type} victim: ${result.error}`,
        victimType: type,
        victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
      });
    }
  } catch (error) {
    console.error("Victim status error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.query.type,
    });
  }
});

// Victim backups list
app.get("/api/victim/backups", async (req, res) => {
  try {
    const { type = "windows" } = req.query;
    const victimUrl = getVictimBaseUrl(type);

    const response = await axios.get(`${victimUrl}/api/backups`, { timeout: 5000 });
    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim backups error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.query.type,
    });
  }
});

// Victim encryption
app.post("/api/victim/encrypt", async (req, res) => {
  try {
    const { targetFolder, type = "windows" } = req.body;
    const victimUrl = getVictimBaseUrl(type);

    console.log(`Encrypting on ${type}: ${targetFolder}`);

    const response = await axios.post(
      `${victimUrl}/api/ransomware/encrypt`,
      { targetFolder },
      { timeout: 60000 }
    );

    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim encrypt error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.body.type,
    });
  }
});

// Victim decryption
app.post("/api/victim/decrypt", async (req, res) => {
  try {
    const { targetFolder, type = "windows" } = req.body;
    const victimUrl = getVictimBaseUrl(type);

    console.log(`Decrypting on ${type}: ${targetFolder}`);

    const response = await axios.post(
      `${victimUrl}/api/ransomware/decrypt`,
      { targetFolder },
      { timeout: 60000 }
    );

    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim decrypt error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.body.type,
    });
  }
});

// Victim logs
app.get("/api/victim/logs", async (req, res) => {
  try {
    const { type = "windows", count = 80 } = req.query;
    const victimUrl = getVictimBaseUrl(type);

    const response = await axios.get(`${victimUrl}/api/logs?count=${count}`, { timeout: 5000 });
    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim logs error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.query.type,
    });
  }
});

// Victim memory dumps
app.get("/api/victim/memory-dumps", async (req, res) => {
  try {
    const { type = "windows" } = req.query;
    const victimUrl = getVictimBaseUrl(type);

    const response = await axios.get(`${victimUrl}/api/memory-dumps`, { timeout: 5000 });
    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim memory dumps error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.query.type,
    });
  }
});

// Victim backup create
app.post("/api/victim/backups/create", async (req, res) => {
  try {
    const { targetFolder, backupType = "manual_backup", type = "windows" } = req.body;
    const victimUrl = getVictimBaseUrl(type);

    console.log(`Creating backup on ${type}: ${targetFolder}`);

    const response = await axios.post(
      `${victimUrl}/api/backups/create`,
      { targetFolder, backupType },
      { timeout: 30000 }
    );

    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim backup create error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.body.type,
    });
  }
});

// Victim backup restore to ORIGINAL folder (yalnız backupFilename ilə)
app.post("/api/victim/backups/restore-original", async (req, res) => {
  try {
    const { backupFilename, type = "windows" } = req.body;
    const victimUrl = getVictimBaseUrl(type);

    console.log(`Restoring backup to original on ${type}: ${backupFilename}`);

    const response = await axios.post(
      `${victimUrl}/api/backups/restore-original`,
      { backupFilename }, // yalnız backupFilename göndəririk
      { timeout: 30000 }
    );

    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim backup restore-original error:", error);

    // Daha yaxşı error mesajı
    let errorMsg = error.message;
    if (error.response?.data?.error) {
      errorMsg = error.response.data.error;
    }

    res.status(500).json({
      success: false,
      error: errorMsg,
      victimType: req.body.type,
    });
  }
});

// Victim backup restore to SPECIFIC folder (əgər victim agent dəstəkləyirsə)
app.post("/api/victim/backups/restore", async (req, res) => {
  try {
    const { backupFilename, restoreFolder, type = "windows" } = req.body;
    const victimUrl = getVictimBaseUrl(type);

    console.log(`Restoring backup on ${type}: ${backupFilename} to ${restoreFolder}`);

    // Əvvəlcə victim agent-in hansı restore endpoint-ləri olduğunu yoxla
    let restoreEndpoint = "/api/backups/restore";
    let restoreBody = { backupFilename };

    // Əgər restoreFolder göndərilibsə, onu da əlavə et
    if (restoreFolder && restoreFolder.trim() !== "") {
      restoreBody.restoreFolder = restoreFolder;
    } else {
      // Əgər restoreFolder yoxdursa, orijinal endpoint istifadə et
      restoreEndpoint = "/api/backups/restore-original";
    }

    const response = await axios.post(`${victimUrl}${restoreEndpoint}`, restoreBody, {
      timeout: 30000,
    });

    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim backup restore error:", error);

    // Əgər restoreFolder ilə error alınarsa, restoreFolder olmadan yenidən cəhd et
    if (restoreFolder && error.response?.status === 400) {
      try {
        console.log(`Trying without restoreFolder parameter...`);
        const victimUrl = getVictimBaseUrl(req.body.type);

        const retryResponse = await axios.post(
          `${victimUrl}/api/backups/restore-original`,
          { backupFilename: req.body.backupFilename },
          { timeout: 30000 }
        );

        return res.json({
          ...retryResponse.data,
          victimType: req.body.type,
          victimIp: req.body.type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
          warning: "Restored to original folder (specific folder not supported)",
        });
      } catch (retryError) {
        console.error("Retry also failed:", retryError);
      }
    }

    let errorMsg = error.message;
    if (error.response?.data?.error) {
      errorMsg = error.response.data.error;
    }

    res.status(500).json({
      success: false,
      error: errorMsg,
      victimType: req.body.type,
    });
  }
});

// Victim backup delete
app.delete("/api/victim/backups/:filename", async (req, res) => {
  try {
    const { type = "windows" } = req.query;
    const { filename } = req.params;
    const victimUrl = getVictimBaseUrl(type);

    console.log(`Deleting backup on ${type}: ${filename}`);

    const response = await axios.delete(
      `${victimUrl}/api/backups/${encodeURIComponent(filename)}`,
      { timeout: 5000 }
    );

    res.json({
      ...response.data,
      victimType: type,
      victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
    });
  } catch (error) {
    console.error("Victim backup delete error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.query.type,
    });
  }
});

// Victim backup download
app.get("/api/victim/backups/download/:filename", async (req, res) => {
  try {
    const { type = "windows" } = req.query;
    const { filename } = req.params;
    const victimUrl = getVictimBaseUrl(type);

    console.log(`Downloading backup from ${type}: ${filename}`);

    // Stream the file from victim agent
    const response = await axios({
      method: "GET",
      url: `${victimUrl}/api/backups/download/${encodeURIComponent(filename)}`,
      responseType: "stream",
      timeout: 30000,
    });

    // Set headers for download
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Type", "application/zip");

    // Pipe the stream
    response.data.pipe(res);
  } catch (error) {
    console.error("Victim backup download error:", error);
    res.status(500).json({
      success: false,
      error: error.message,
      victimType: req.query.type,
    });
  }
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

    searchQuery += " | table _time host source sourcetype _raw | sort - _time | head 50000";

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

// ====== /api/alerts (Splunk MULTI saved search nəticələri) ======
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

    // hər savedsearch üçün export çağır, nəticələri birləşdir
    const resultsAll = await Promise.all(
      ALERT_SAVEDSEARCHES.map(async (name) => {
        const searchQuery =
          `| savedsearch "${name}" ` +
          `| eval alert_name="${name}" ` +
          `| table _time host source sourcetype alert_name _raw ` +
          `| sort - _time | head 5000`;

        const params = new URLSearchParams();
        params.append("search", searchQuery);
        params.append("output_mode", "json");

        const response = await splunk.post("/services/search/jobs/export", params, {
          responseType: "text",
        });

        const text = (response.data || "").trim();
        if (!text) return [];

        const rawResults = text
          .split("\n")
          .filter((line) => line.trim() !== "")
          .map((line) => JSON.parse(line).result);

        return rawResults.map((item, idx) => ({
          id: `${name}-${idx + 1}`,
          alert_name: item.alert_name || name,
          time: item._time,
          host: item.host,
          source: item.source,
          sourcetype: item.sourcetype || name,
          raw: item._raw,
        }));
      })
    );

    // merge
    let alerts = resultsAll.flat();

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

    // sort desc
    alerts.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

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
    console.error("Splunk MULTI ALERT API Error:", err?.response?.data || err.message);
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
      resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || "Gemini boş cavab qaytardı.";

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
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ====== /api/simulation/encrypt (legacy, geri uyumluluk) ======
app.post("/api/simulation/encrypt", async (req, res) => {
  try {
    const { folder, type = "windows" } = req.body;

    if (!folder) {
      return res.status(400).json({
        success: false,
        error: "Folder path is required",
      });
    }

    const timeline = [];
    const t0 = Date.now();

    const push = (event, delay = 0) => {
      if (delay > 0) return;
      const sec = Math.floor((Date.now() - t0) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, "0");
      const ss = String(sec % 60).padStart(2, "0");
      timeline.push({ time: `${mm}:${ss}`, event });
      console.log(`[${mm}:${ss}] ${event}`);
    };

    push("🔒 Encryption started");
    await sleep(1000);

    push(`Target folder: ${folder}`);
    push(`Victim type: ${type}`);
    await sleep(500);

    // Victim agent-ə bağlan
    try {
      push(`Connecting to ${type} victim agent...`);
      await sleep(1000);

      const result = await checkVictimAgent(type);
      if (!result.success) {
        push(`❌ Cannot connect to ${type} victim agent`);
        return res.json({
          success: false,
          error: `Victim agent (${type}) is offline`,
          timeline,
        });
      }

      push(`✅ ${type} victim agent is online`);
      await sleep(500);
    } catch (e) {
      push(`❌ Cannot connect to ${type} victim agent: ${e.message}`);
      return res.json({
        success: false,
        error: `Victim agent (${type}) connection failed`,
        timeline,
      });
    }

    // Şifrələ
    try {
      push("Starting encryption process...");
      await sleep(2000);

      const victimUrl = getVictimBaseUrl(type);
      const response = await axios.post(
        `${victimUrl}/api/ransomware/encrypt`,
        { targetFolder: folder },
        { timeout: 30000 }
      );

      await sleep(1500);

      const encryptedFiles = response.data?.encryptedFiles || 0;
      push(`✅ Encryption completed (${encryptedFiles} files encrypted)`);

      return res.json({
        success: true,
        encryptedFiles: encryptedFiles,
        victimType: type,
        victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
        targetFolder: folder,
        timeline,
      });
    } catch (error) {
      await sleep(1000);
      push(`❌ Encryption failed: ${error.message}`);
      return res.json({
        success: false,
        error: error.message,
        victimType: type,
        victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
        targetFolder: folder,
        timeline,
      });
    }
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// ====== /api/simulation/decrypt (legacy, geri uyumluluk) ======
app.post("/api/simulation/decrypt", async (req, res) => {
  try {
    const { folder, type = "windows" } = req.body;

    if (!folder) {
      return res.status(400).json({
        success: false,
        error: "Folder path is required",
      });
    }

    const timeline = [];
    const t0 = Date.now();

    const push = (event, delay = 0) => {
      if (delay > 0) return;
      const sec = Math.floor((Date.now() - t0) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, "0");
      const ss = String(sec % 60).padStart(2, "0");
      timeline.push({ time: `${mm}:${ss}`, event });
      console.log(`[${mm}:${ss}] ${event}`);
    };

    push("🔓 Decryption started");
    await sleep(1000);

    push(`Target folder: ${folder}`);
    push(`Victim type: ${type}`);
    await sleep(500);

    // Victim agent-ə bağlan
    try {
      push(`Connecting to ${type} victim agent...`);
      await sleep(1000);

      const result = await checkVictimAgent(type);
      if (!result.success) {
        push(`❌ Cannot connect to ${type} victim agent`);
        return res.json({
          success: false,
          error: `Victim agent (${type}) is offline`,
          timeline,
        });
      }

      push(`✅ ${type} victim agent is online`);
      await sleep(500);
    } catch (e) {
      push(`❌ Cannot connect to ${type} victim agent: ${e.message}`);
      return res.json({
        success: false,
        error: `Victim agent (${type}) connection failed`,
        timeline,
      });
    }

    // Deşifrələ
    try {
      push("Starting decryption process...");
      await sleep(2000);

      const victimUrl = getVictimBaseUrl(type);
      const response = await axios.post(
        `${victimUrl}/api/ransomware/decrypt`,
        { targetFolder: folder },
        { timeout: 30000 }
      );

      await sleep(1500);

      const restoredFiles = response.data?.restoredFiles || 0;
      push(`✅ Decryption completed (${restoredFiles} files restored)`);

      return res.json({
        success: true,
        restoredFiles: restoredFiles,
        victimType: type,
        victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
        targetFolder: folder,
        timeline,
      });
    } catch (error) {
      await sleep(1000);
      push(`❌ Decryption failed: ${error.message}`);
      return res.json({
        success: false,
        error: error.message,
        victimType: type,
        victimIp: type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS,
        targetFolder: folder,
        timeline,
      });
    }
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

// ====== /api/simulation/trigger (ORIJINAL, geri uyumluluk) ======
app.post("/api/simulation/trigger", async (req, res) => {
  try {
    const { action, targetIp, password, folder, type = "windows" } = req.body || {};

    let usedIp = targetIp || (type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS);
    let targetBaseUrl = `http://${usedIp}:${VICTIM_PORT}`;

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
      folder ||
      (type === "windows"
        ? "C:\\Users\\sanan\\Desktop\\Projects\\test_simulation"
        : "/home/user/test_simulation");

    push("Simulation started");
    push(`Target selected: ${usedIp} (${type})`);

    // əvvəl remote yoxla, alınmasa localhost fallback
    try {
      push(`Checking victim agent: ${targetBaseUrl}/api/status`);
      await axios.get(`${targetBaseUrl}/api/status`, { timeout: 8000 });
      push("Victim agent is reachable");
    } catch (e) {
      push(`Victim unreachable on ${usedIp}. Falling back to default ${type} agent`);
      targetBaseUrl = getVictimBaseUrl(type);
      usedIp = type === "linux" ? VICTIM_IP_LINUX : VICTIM_IP_WINDOWS;

      try {
        push(`Checking victim agent: ${targetBaseUrl}/api/status`);
        await axios.get(`${targetBaseUrl}/api/status`, { timeout: 8000 });
        push(`${type} agent is reachable`);
      } catch (e2) {
        push(`❌ No agent reachable (${type})`);
        return res.json({
          success: false,
          error: `Cannot connect to victim (${usedIp})`,
          fallback: true,
          victimIp: usedIp,
          victimType: type,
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
        message: `Simulation completed on ${usedIp} (${type})`,
        victimIp: usedIp,
        victimType: type,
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
        victimType: type,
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
// ====== RANSOMWARE GLOBAL INTELLIGENCE ======
const RANSOM_LIVE_BASE =
  process.env.RANSOM_LIVE_BASE || "https://api.ransomware.live/v2";
const RANSOM_INTEL_REFRESH_MS =
  Number(process.env.RANSOM_INTEL_REFRESH_MS || 60 * 60 * 1000);

let ransomIntelCache = {
  ok: false,
  updatedAt: null,
  recentVictims: [],
  error: null,
};

async function refreshRansomIntel() {
  try {
    const resp = await axios.get(`${RANSOM_LIVE_BASE}/recentvictims`, {
      timeout: 15000,
    });

    ransomIntelCache = {
      ok: true,
      updatedAt: new Date().toISOString(),
      recentVictims: resp.data || [],
      error: null,
    };

    console.log("🧠 Ransom Intelligence refreshed");
  } catch (err) {
    ransomIntelCache.ok = false;
    ransomIntelCache.error = err.message;
    console.error("❌ Ransom Intel error:", err.message);
  }
}

// start + hourly refresh
refreshRansomIntel();
setInterval(refreshRansomIntel, RANSOM_INTEL_REFRESH_MS);

// API → frontend
app.get("/api/ransom-intelligence", (req, res) => {
  const limit = Number(req.query.limit || 20);

  res.json({
    ok: ransomIntelCache.ok,
    updatedAt: ransomIntelCache.updatedAt,
    victims: ransomIntelCache.recentVictims.slice(0, limit),
  });
});


// ====== Bütün victim agentları yoxla ======
app.get("/api/victims/check", async (req, res) => {
  try {
    const windowsCheck = await checkVictimAgent("windows");
    const linuxCheck = await checkVictimAgent("linux");

    res.json({
      windows: windowsCheck,
      linux: linuxCheck,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Ransomware Simulation Proxy Server",
    version: "2.0",
    features: [
      "Multi-victim support (Windows/Linux)",
      "Splunk integration",
      "Gemini AI assistant",
      "Encryption/Decryption proxy",
      "Backup management",
    ],
    victims: {
      windows: `http://${VICTIM_IP_WINDOWS}:${VICTIM_PORT}`,
      linux: `http://${VICTIM_IP_LINUX}:${VICTIM_PORT}`,
    },
    endpoints: {
      victimStatus: "/api/victim/status?type=windows|linux",
      victimEncrypt: "POST /api/victim/encrypt",
      victimDecrypt: "POST /api/victim/decrypt",
      victimBackups: "/api/victim/backups?type=windows|linux",
      victimLogs: "/api/victim/logs?type=windows|linux",
      allVictims: "/api/victims/check",
      splunkLogs: "/api/logs",
      splunkAlerts: "/api/alerts",
      aiAssistant: "POST /api/assistant",
    },
  });
});

// Server başlat
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("========================================");
  console.log(`🚀 RANSOMWARE SIMULATION PROXY SERVER v2.0`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log("========================================");
  console.log(`🖥️  Windows Victim: http://${VICTIM_IP_WINDOWS}:${VICTIM_PORT}`);
  console.log(`🐧 Linux Victim: http://${VICTIM_IP_LINUX}:${VICTIM_PORT}`);
  console.log("========================================");
  console.log("✅ Proxy endpoints ready:");
  console.log("   GET  /api/victim/status?type=windows|linux");
  console.log("   POST /api/victim/encrypt");
  console.log("   POST /api/victim/decrypt");
  console.log("   GET  /api/victim/backups?type=windows|linux");
  console.log("   GET  /api/victim/logs?type=windows|linux");
  console.log("   GET  /api/victims/check");
  console.log("========================================");

  console.log("✅ Splunk Alerts enabled for savedsearches:", ALERT_SAVEDSEARCHES.join(", "));
});
