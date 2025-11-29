// server.js

const express = require("express");
const axios = require("axios");
const https = require("https");
const cors = require("cors");
const { URLSearchParams } = require("url");

const app = express();
app.use(cors());

// ====== SPLUNK KONFİQURASİYASI ======
const SPLUNK_HOST = "https://192.168.110.180:8089";
const SPLUNK_USER = "admin";
const SPLUNK_PASS = "securetech";

// Ransom index adın fərqlidirsə, burda dəyiş
const RANSOM_INDEX = "ransom";

const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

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

// ====== /api/logs ======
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
      params.append("earliest_time", from); // məsələn 2025-11-29T10:00:00Z
    }
    if (to) {
      params.append("latest_time", to); // məsələn 2025-11-29T12:00:00Z
    }

    const response = await splunk.post(
      "/services/search/jobs/export",
      params,
      { responseType: "text" }
    );

    const text = (response.data || "").trim();
    if (!text) return res.json([]);

    const rawResults = text.split("\n").map((line) => JSON.parse(line).result);

    // DİQQƏT: raw = item._raw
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

app.get("/", (req, res) => {
  res.send("Splunk proxy server is running");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
