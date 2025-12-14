import React from "react";
import EndpointTable from "../components/EndpointTable";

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

const Endpoints = () => {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-3 text-gray-800">
        Endpoints (Agent-based)
      </h1>
      <p className="text-sm text-gray-500 mb-3">
        This table shows the hosts visible through the agent: IP, hostname, OS,
        status, etc.
      </p>
      <EndpointTable endpoints={endpointsData} />
    </div>
  );
};

export default Endpoints;
