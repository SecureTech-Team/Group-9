// src/assistant/SecurityAssistantWidget.jsx
import React, { useState } from "react";
import "./assistant.css";

export default function SecurityAssistantWidget({
  onSend,
  messages,
  attachedLog,
  onClear,        // ⭐ yeni prop
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    setLoading(true);
    await onSend(input);
    setInput("");
    setLoading(false);
  };

  const handleClear = () => {
    if (onClear) {
      onClear();
    }
  };

  return (
    <div className="sa-widget">
      <input type="checkbox" id="sa-toggle" className="sa-toggle" />
      <label htmlFor="sa-toggle" className="sa-button">
        SOC AI
      </label>

      <div className="sa-panel">
        <div className="sa-header">
          <div>
            <div className="sa-title">Ransomware SOC Assistant</div>
            <div className="sa-subtitle">Sual ver, log analiz et</div>
          </div>

          {/* ⭐ Header sağında “Təmizlə” düyməsi */}
          <button
            type="button"
            className="sa-clear-btn"
            onClick={handleClear}
          >
            Təmizlə
          </button>
        </div>

        {attachedLog && (
          <div className="sa-log-tag">
            Log attached: {attachedLog.host} — {attachedLog.sourcetype}
          </div>
        )}

        <div className="sa-messages">
          {messages.map((m, i) => (
            <div
              key={i}
              className={
                m.role === "user" ? "sa-msg sa-msg-user" : "sa-msg sa-msg-ai"
              }
            >
              {m.content}
            </div>
          ))}
          {loading && <div className="sa-msg sa-msg-ai">Düşünürəm...</div>}
        </div>

        <div className="sa-input-row">
          <textarea
            rows={2}
            placeholder="Məs: 'Bu alert nə dərəcədə risklidir?'"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button onClick={handleSend} disabled={loading}>
            Göndər
          </button>
        </div>
      </div>
    </div>
  );
}
