// src/assistant/SecurityAssistantWidget.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./assistant.css";

export default function SecurityAssistantWidget({
  onSend,
  messages,
  attachedLog,
  onClear,
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ panel open/close + expand
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const inputRef = useRef(null);
  const messagesRef = useRef(null);

  // ✅ Ask AI (attach) gələn kimi panel avtomatik açılsın
  useEffect(() => {
    if (attachedLog) {
      setOpen(true);
      // istəyirsənsə avtomatik full-screen aç: setExpanded(true)
      setExpanded(false);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [attachedLog]);

  // ✅ yeni mesaj gələndə aşağı scroll
  useEffect(() => {
    if (!messagesRef.current) return;
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, loading, open, expanded]);

  const attachedText = useMemo(() => {
    if (!attachedLog) return null;
    const host = attachedLog.host || "-";
    const st = attachedLog.sourcetype || "-";
    const src = attachedLog.source ? ` — ${attachedLog.source}` : "";
    return `Log attached: ${host} — ${st}${src}`;
  }, [attachedLog]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;
    setLoading(true);
    try {
      await onSend(text);
      setInput("");
      setTimeout(() => inputRef.current?.focus(), 0);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    onClear?.();
    setInput("");
    setLoading(false);
    // panel açıq qalsın deyə bağlamırıq
  };

  const toggleOpen = () => {
    setOpen((v) => !v);
    if (!open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  const toggleExpand = () => {
    setExpanded((v) => !v);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const closePanel = () => {
    setOpen(false);
    setExpanded(false);
  };

  // ✅ ESC ilə bağla (expanded/normal)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && open) {
        closePanel();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={`sa-widget ${open ? "is-open" : ""} ${expanded ? "expanded" : ""}`}>
      {/* Overlay yalnız expanded olanda */}
      {open && expanded && (
        <div className="sa-overlay" onMouseDown={closePanel} />
      )}

      {/* Floating button */}
      <button type="button" className="sa-button" onClick={toggleOpen}>
        SOC AI
      </button>

      {/* Panel */}
      <div
        className="sa-panel"
        role="dialog"
        aria-modal={expanded ? "true" : "false"}
        onMouseDown={(e) => e.stopPropagation()} // ✅ panel içində click bağlamasın
      >
        <div className="sa-header">
          <div>
            <div className="sa-title">Ransomware SOC Assistant</div>
            <div className="sa-subtitle">Ask questions, analyze logs</div>
          </div>

          <div className="sa-header-actions">
            <button
              type="button"
              className="sa-expand-btn"
              title={expanded ? "Exit full screen" : "Full screen"}
              onClick={toggleExpand}
            >
              {expanded ? "⤢" : "⤢"}
            </button>

            <button
              type="button"
              className="sa-clear-btn"
              onClick={handleClear}
              title="Clear chat"
            >
              Clear
            </button>

            <button
              type="button"
              className="sa-close-btn"
              onClick={closePanel}
              title="Close"
            >
              ×
            </button>
          </div>
        </div>

        {attachedText && <div className="sa-log-tag">{attachedText}</div>}

        <div className="sa-messages" ref={messagesRef}>
          {messages.map((m, i) => (
            <div
              key={i}
              className={m.role === "user" ? "sa-msg sa-msg-user" : "sa-msg sa-msg-ai"}
            >
              {m.content}
            </div>
          ))}
          {loading && <div className="sa-msg sa-msg-ai">Thinking...</div>}
        </div>

        <div className="sa-input-row">
          <textarea
            ref={inputRef}
            rows={2}
            placeholder="Example: How risky is this alert?"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              // Enter = send, Shift+Enter = newline
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <button type="button" onClick={handleSend} disabled={loading}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
