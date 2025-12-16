// src/pages/RansomIntelligence.js
import React, { useEffect, useMemo, useState } from "react";
import "../style/ransomIntelligence.css";

export default function RansomIntelligence() {
  const [data, setData] = useState({ ok: false, updatedAt: null, victims: [] });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest"); // newest | group | country

  const fetchIntel = async () => {
    try {
      setLoading(true);
      setErr("");

      const res = await fetch("/api/ransom-intelligence?limit=100");
      const text = await res.text();
      if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html")) {
        throw new Error("API yerinə HTML gəldi. proxy + restart yoxla.");
      }
      const json = JSON.parse(text);
      setData(json);
    } catch (e) {
      setErr(e?.message || "Fetch failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntel();
    const t = setInterval(fetchIntel, 60 * 60 * 1000); // 1 saat
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Normalize fields (API-də adlar fərqli ola bilər)
  const normalized = useMemo(() => {
    const list = Array.isArray(data.victims) ? data.victims : [];
    return list.map((v) => {
      const victim = v.victim || v.name || v.company || "Unknown";
      const group = v.group || v.threatactor || v.actor || "Unknown";
      const country = v.country || v.location || "—";
      const website = v.website || v.domain || "";
      const dateRaw = v.discovery_date || v.discovered || v.date || v.published || null;
      const date = dateRaw ? new Date(dateRaw) : null;
      const dateText = date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : "—";
      return { victim, group, country, website, date, dateText, raw: v };
    });
  }, [data]);

  const filteredSorted = useMemo(() => {
    const s = q.trim().toLowerCase();
    let out = normalized;

    if (s) {
      out = out.filter((x) => {
        return (
          x.victim.toLowerCase().includes(s) ||
          x.group.toLowerCase().includes(s) ||
          String(x.country).toLowerCase().includes(s) ||
          String(x.website).toLowerCase().includes(s)
        );
      });
    }

    out = [...out].sort((a, b) => {
      if (sort === "group") return a.group.localeCompare(b.group);
      if (sort === "country") return String(a.country).localeCompare(String(b.country));
      // newest default
      const ad = a.date ? a.date.getTime() : 0;
      const bd = b.date ? b.date.getTime() : 0;
      return bd - ad;
    });

    return out;
  }, [normalized, q, sort]);

  return (
    <div className="ri-page">
      <div className="ri-top">
        <div>
          <h2 className="ri-title">Ransom Intelligence</h2>
          <p className="ri-sub">
            Updated: {data.updatedAt ? new Date(data.updatedAt).toLocaleString() : "—"}
            <span className={`ri-pill ${data.ok ? "ok" : "bad"}`}>
              {data.ok ? "Live" : "Degraded"}
            </span>
          </p>
        </div>

        <div className="ri-actions">
          <button className="ri-btn" onClick={fetchIntel} type="button">
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {err && <div className="ri-error">{err}</div>}

      <div className="ri-toolbar">
        <div className="ri-search">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search victims, groups, country, website…"
          />
        </div>

        <div className="ri-select">
          <label>Sort</label>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="group">Group</option>
            <option value="country">Country</option>
          </select>
        </div>

        <div className="ri-count">
          Showing <b>{filteredSorted.length}</b> / {normalized.length}
        </div>
      </div>

      <div className="ri-grid">
        {filteredSorted.map((x, idx) => (
          <div className="ri-card" key={`${x.victim}-${idx}`}>
            <div className="ri-card-head">
              <div className="ri-card-title" title={x.victim}>
                {x.victim}
              </div>
              <div className="ri-flag" title={x.country}>
                {String(x.country).slice(0, 2).toUpperCase()}
              </div>
            </div>

            <div className="ri-badges">
              <span className="ri-badge">{x.group}</span>
              {x.country && x.country !== "—" && <span className="ri-badge soft">{x.country}</span>}
            </div>

            <div className="ri-meta">
              <div className="ri-meta-row">
                <span className="ri-meta-k">Discovery</span>
                <span className="ri-meta-v">{x.dateText}</span>
              </div>

              <div className="ri-meta-row">
                <span className="ri-meta-k">Website</span>
                <span className="ri-meta-v">
                  {x.website ? (
                    <a
                      className="ri-link"
                      href={x.website.startsWith("http") ? x.website : `https://${x.website}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {x.website}
                    </a>
                  ) : (
                    "—"
                  )}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
