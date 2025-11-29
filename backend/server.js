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

// ====== API ROUTE: /api/logs ======
app.get("/api/logs", async (req, res) => {
  try {
    // BU QUERY Splunk UI-də istifadə etdiyinlə EYNİDİR:
    // source="dns.log.gz" host="splunk" sourcetype="dns"
    const searchQuery =
      'search source="dns.log.gz" host="splunk" sourcetype="dns" | head 50';

    // Curl-da -d ilə göndərdiyimizin eynisi
    const params = new URLSearchParams();
    params.append("search", searchQuery);
    params.append("output_mode", "json");

    // 1) SEARCH JOB YARADIRIQ
    const jobResp = await splunk.post(
      "/services/search/jobs",
      params.toString()
    );

    console.log("JOB RAW RESP:", jobResp.data);

    const jobData =
      typeof jobResp.data === "string"
        ? JSON.parse(jobResp.data)
        : jobResp.data;

    const sid = jobData.sid;
    if (!sid) {
      console.error("SID tapılmadı:", jobData);
      return res
        .status(500)
        .json({ error: "SID not returned from Splunk", raw: jobData });
    }

    console.log("GOT SID:", sid);

    // Nəticə hazır olsun deyə 1 saniyə gözləyirik
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // 2) SEARCH NƏTİCƏLƏRİNİ OXUYURUQ
    const resultResp = await splunk.get(
      `/services/search/jobs/${encodeURIComponent(
        sid
      )}/results?output_mode=json&count=50`
    );

    console.log("RESULT RAW RESP:", resultResp.data);

    // Boş body gəlibsə
    if (
      resultResp.data === undefined ||
      (typeof resultResp.data === "string" &&
        resultResp.data.trim().length === 0)
    ) {
      console.warn("Empty results body from Splunk");
      return res.json([]);
    }

    const resultData =
      typeof resultResp.data === "string"
        ? JSON.parse(resultResp.data)
        : resultResp.data;

    const results = resultData.results || [];

    // Frontend üçün sadə JSON massiv qaytarırıq
    return res.json(results);
  } catch (err) {
    if (err.response) {
      console.error("SPLUNK STATUS:", err.response.status);
      console.error("SPLUNK DATA:", err.response.data);
    } else {
      console.error("SPLUNK ERROR:", err.message);
    }
    return res.status(500).send("Splunk API error");
  }
});

// ====== SERVERİ İŞƏ SALIRIQ ======
app.listen(5000, () => {
  console.log("Backend API is running on http://localhost:5000");
});
