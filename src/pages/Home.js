// src/pages/Home.js

import React from "react";
import DashboardCards from "../components/DashboardCards";
import EndpointTable from "../components/EndpointTable";
import AlertsList from "../components/AlertsList";
import OverviewCharts from "../components/OverviewCharts";
import "../style/dashboard.css";

const endpointsData = [
  {
    ip: "192.168.1.10",
    hostname: "WIN-HOST-01",
    os: "Windows 10",
    status: "Running",
    agent: "Online",
    lastSeen: "2025-11-28 20:00",
  },
  {
    ip: "192.168.1.11",
    hostname: "WIN-HOST-02",
    os: "Windows 10",
    status: "Under Attack",
    agent: "Online",
    lastSeen: "2025-11-28 20:02",
  },
  {
    ip: "192.168.1.12",
    hostname: "LINUX-SRV-01",
    os: "Ubuntu 22.04",
    status: "Suspicious",
    agent: "Offline",
    lastSeen: "2025-11-28 19:58",
  },
];

const alertsData = [
  {
    severity: "Critical",
    title: "Mass file encryption activity detected",
    ip: "192.168.1.11",
    hostname: "WIN-HOST-02",
    time: "2025-11-28 20:05",
  },
  {
    severity: "High",
    title: "Abnormal file write rate on test folder",
    ip: "192.168.1.10",
    hostname: "WIN-HOST-01",
    time: "2025-11-28 19:58",
  },
  {
    severity: "Medium",
    title: "Endpoint isolation requested by orchestrator",
    ip: "192.168.1.11",
    hostname: "WIN-HOST-02",
    time: "2025-11-28 20:06",
  },
];

const Home = () => {
  return (
    <div>
      <DashboardCards />

      {/* NEW: charts built from live Splunk logs */}
      <OverviewCharts />

      <div className="section-title">Recent Activity</div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <EndpointTable endpoints={endpointsData} />
        </div>
        <div className="dashboard-side">
          <AlertsList alerts={alertsData} />
        </div>
      </div>
    </div>
  );
};

export default Home;
