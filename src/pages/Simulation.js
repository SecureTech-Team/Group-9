import React from "react";
import "../style/simulation.css";

const Simulation = () => {
  return (
    <div className="sim-page">
      <div className="sim-header-row">
        <div>
          <h1 className="sim-title">Ransomware Simulation</h1>
          <p className="sim-subtitle">
            Təhlükəsiz “benign encryption” simulyasiyası, mass change detection və
            manual restore axınını buradan idarə edə bilərsiniz.
          </p>
        </div>
      </div>

      <div className="sim-layout">
        {/* Sol: nəzarət paneli */}
        <div className="sim-left">
          <div className="sim-card">
            <h2 className="sim-card-title">Simulation Controls</h2>
            <p className="sim-card-text">
              Hackathon üçün backend olmadan yalnız UI göstərilir. Real
              senaridə agent test folderdə faylları şifrələyir (benign),
              kütləvi dəyişiklikləri loglayır və SIEM-ə alert göndərilir.
            </p>

            <div className="sim-actions">
              <button className="sim-btn primary">Encrypt Test Folder</button>
              <button className="sim-btn secondary">Detect Mass Changes</button>
              <button className="sim-btn secondary">Trigger Alert to SIEM</button>
              <button className="sim-btn ghost">Manual Restore from Backup</button>
            </div>

            <p className="sim-note">
              Qeyd: Bu düymələr hazırda yalnız demo məqsədlidir və heç bir real
              endpoint-ə toxunmur.
            </p>
          </div>

          <div className="sim-card">
            <h2 className="sim-card-title">Last Simulation Summary</h2>
            <ul className="sim-summary-list">
              <li>
                <span className="label">Test Folder:</span>{" "}
                <span className="value">C:\lab\ransomware_test\</span>
              </li>
              <li>
                <span className="label">Encrypted Files:</span>{" "}
                <span className="value">154 (benign)</span>
              </li>
              <li>
                <span className="label">Detected:</span>{" "}
                <span className="value accent">MASS_FILE_CHANGE</span>
              </li>
              <li>
                <span className="label">Alert Sent To:</span>{" "}
                <span className="value">Hackathon-SIEM Demo</span>
              </li>
              <li>
                <span className="label">Restore:</span>{" "}
                <span className="value success">
                  Completed from verified snapshot
                </span>
              </li>
              <li>
                <span className="label">Total Time:</span>{" "}
                <span className="value">37 seconds</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Sağ: incident timeline */}
        <div className="sim-right">
          <div className="sim-card sim-timeline-card">
            <h2 className="sim-card-title">Incident Timeline (Demo)</h2>
            <ol className="sim-timeline">
              <li>
                <span className="time">00:00</span>
                <div className="event">
                  <div className="event-title">Simulation started</div>
                  <div className="event-text">
                    Operator benign ransomware simulyasiyasını işə saldı.
                  </div>
                </div>
              </li>
              <li>
                <span className="time">00:08</span>
                <div className="event">
                  <div className="event-title">Mass file changes detected</div>
                  <div className="event-text">
                    Agent test folderdə kütləvi dəyişiklikləri aşkar etdi və
                    log yazdı.
                  </div>
                </div>
              </li>
              <li>
                <span className="time">00:11</span>
                <div className="event">
                  <div className="event-title">Alert sent to SIEM</div>
                  <div className="event-text">
                    SIEM-də “Suspicious Encryption Activity” qaydası tetiklənir.
                  </div>
                </div>
              </li>
              <li>
                <span className="time">00:18</span>
                <div className="event">
                  <div className="event-title">Endpoint isolated</div>
                  <div className="event-text">
                    Orchestrator host-u şəbəkədən ayırır (lab şəbəkəsi daxilində).
                  </div>
                </div>
              </li>
              <li>
                <span className="time">00:30</span>
                <div className="event">
                  <div className="event-title">Restore from snapshot</div>
                  <div className="event-text">
                    Test folder doğrulanmış backup-dan bərpa olunur.
                  </div>
                </div>
              </li>
              <li>
                <span className="time">00:37</span>
                <div className="event">
                  <div className="event-title">Incident closed</div>
                  <div className="event-text">
                    SOC analitik review üçün logları və timeline-ı saxlayır.
                  </div>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulation;
