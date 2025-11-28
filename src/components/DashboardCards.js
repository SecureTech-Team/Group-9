import React from "react";
import "../style/dashboard.css";

const DashboardCards = ({ summary }) => {
  const cards = summary || [
    { title: "Total Endpoints", value: 12 },
    { title: "Online", value: 10 },
    { title: "Offline", value: 2 },
    { title: "Under Attack", value: 1 },
  ];

  return (
    <div className="cards-grid">
      {cards.map((card, idx) => (
        <div key={idx} className="stat-card">
          <div className="stat-label">{card.title}</div>
          <div className="stat-value">{card.value}</div>
        </div>
      ))}
    </div>
  );
};

export default DashboardCards;
