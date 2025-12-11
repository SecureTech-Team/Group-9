// server.js

require("dotenv").config(); // <-- .env-i yüklə

const express = require("express");
const axios = require("axios");
const https = require("https");
const cors = require("cors");
const { URLSearchParams } = require("url");
const fs = require("fs");
const path = require("path");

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
// (UI-də Title: alert → burada da "alert")
const ALERT_SAVEDSEARCH = "alert";

// self-signed sertifikat üçün
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

// Splunk üçün hazır axios instance
const splunk = axios.create({
  baseURL: SPLUNK_HOST,
  auth: {
    username: SPLUNK_USER,
    password: SPLUNK_PASS,
  },
  httpsAgent,
  headers: {
    "Content-Type": "application/x-www-form-urlencoded",
  },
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

  // Əvvəlcə 1.5 + generateContent dəstəkləyən model axtarırıq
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
    fs.writeFile(
      ENDPOINTS_FILE,
      JSON.stringify(endpoints, null, 2),
      (err) => {
        if (err) {
          console.error("Failed to save endpoints.json:", err.message);
        }
      }
    );
  } catch (e) {
    console.error("Error scheduling endpoints save:", e.message);
  }
};

// ====== ENDPOINT HEARTBEAT ======
app.post("/api/endpoint/heartbeat", (req, res) => {
  const { ip, hostname, os, status, agent } = req.body || {};

  if (!hostname) {
    return res.status(400).json({ error: "hostname required" });
  }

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

  // diskə yaz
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

      // Agentdən 30 saniyədən çox heartbeat gəlməyibsə → Offline
      if (diffSec > OFFLINE_THRESHOLD) {
        status = "Offline";
      } else if (ep.rawStatus) {
        // Əks halda agent nə göndəribsə o olsun (default: Running)
        status = ep.rawStatus;
      }

      return {
        ip: ep.ip,
        hostname: ep.hostname,
        os: ep.os,
        agent: ep.agent,
        lastSeen: ep.lastSeen, // frontend Baki vaxtına çevirir
        status,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime()
    );

  res.json(list);
});

// ====== /api/logs (Splunk – All logs) ======
app.get("/api/logs", async (req, res) => {
  try {
    const { sourcetype, source, search, from, to } = req.query;

    // Bütün indexlər + ransomware index
    let searchQuery = `search (index=* OR index=${RANSOM_INDEX})`;

    if (sourcetype && sourcetype !== "All") {
      searchQuery += ` sourcetype="${sourcetype}"`;
    }

    if (source && source !== "All") {
      searchQuery += ` source="${source}"`;
    }

    if (search && search.trim() !== "") {
      searchQuery += ` ${search}`;
    }

    // Nəticə sahələri
    searchQuery +=
      ' | table _time host source sourcetype _raw | sort - _time | head 50000';

    const params = new URLSearchParams();
    params.append("search", searchQuery);
    params.append("output_mode", "json");

    // Time range (frontend-dən ISO gəlir)
    if (from) {
      params.append("earliest_time", from);
    }
    if (to) {
      params.append("latest_time", to);
    }

    const response = await splunk.post(
      "/services/search/jobs/export",
      params,
      { responseType: "text" }
    );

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

    // Splunk Alerts bölməsindəki saved search
    let searchQuery =
      `| savedsearch "${ALERT_SAVEDSEARCH}" ` +
      `| table _time host source sourcetype _raw ` +
      `| sort - _time | head 5000`;

    const params = new URLSearchParams();
    params.append("search", searchQuery);
    params.append("output_mode", "json");

    const response = await splunk.post(
      "/services/search/jobs/export",
      params,
      { responseType: "text" }
    );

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

    // JS tərəfində time filter (savedsearch çox vaxt earliest/latest-i saymır)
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

    res.json(alerts);
  } catch (err) {
    console.error(
      "Splunk ALERT API Error:",
      err?.response?.data || err.message
    );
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

    // Google-dan uyğun modeli tap
    const modelName = await ensureGeminiModel(); // məsələn "models/gemini-1.5-pro"

    const resp = await axios.post(
      `https://generativelanguage.googleapis.com/v1/${modelName}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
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

// Root
app.get("/", (req, res) => {
  res.send("Splunk proxy server is running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
