// src/components/DashboardCards.js
import React, { useEffect, useState } from "react";
import "../style/dashboard.css";

const API_BASE = "http://192.168.30.85:5000";

const DashboardCards = ({ summary }) => {
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchEndpoints = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${API_BASE}/api/endpoints`);
      const data = await res.json();
      setEndpoints(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load endpoint stats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEndpoints();
    const interval = setInterval(fetchEndpoints, 5000); // hər 5 saniyədən bir yenilə
    return () => clearInterval(interval);
  }, []);

  const total = endpoints.length;
  const online = endpoints.filter((ep) => ep.status === "Running").length;
  const offline = endpoints.filter((ep) => ep.status === "Offline").length;
  const underAttack = endpoints.filter(
    (ep) => ep.status === "Under Attack"
  ).length;

  const cards = [
    { title: "Total Endpoints", value: loading ? "…" : total },
    { title: "Online", value: loading ? "…" : online },
    { title: "Offline", value: loading ? "…" : offline },
    { title: "Under Attack", value: loading ? "…" : underAttack },
  ];

  return (
    <div className="cards-grid">
      {cards.map((card, idx) => (
        <div key={idx} className="stat-card">
          <div className="stat-label">{card.title}</div>
          <div className="stat-value">{card.value}</div>
        </div>
      ))}

      {error && <p className="error-text small-text">{error}</p>}
    </div>
  );
};

export default DashboardCards;
