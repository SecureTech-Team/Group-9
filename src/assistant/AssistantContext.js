// src/assistant/AssistantContext.jsx
import React, { createContext, useContext, useState } from "react";
import SecurityAssistantWidget from "./SecurityAssistantWidget";

const AssistantContext = createContext(null);

// 🔗 Backend URL – Logs.js ilə eyni
const API_BASE = "http://192.168.30.85:5000";

export function AssistantProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [attachedLog, setAttachedLog] = useState(null);

  const sendMessage = async (text) => {
    const userMsg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch(`${API_BASE}/api/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          logContext: attachedLog,
        }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch (e) {
        data = {};
      }

      if (!res.ok) {
        const errText =
          data.reply ||
          `AI server error: HTTP ${res.status}. Backend loglarını yoxla.`;
        const aiMsg = { role: "assistant", content: errText };
        setMessages((prev) => [...prev, aiMsg]);
        return;
      }

      const aiMsg = {
        role: "assistant",
        content: data.reply || "Boş cavab gəldi.",
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error("AI request failed:", err);
      const aiMsg = {
        role: "assistant",
        content:
          "AI serverə ümumiyyətlə çatmaq olmur (network / CORS). Backend URL və şəbəkəni yoxla.",
      };
      setMessages((prev) => [...prev, aiMsg]);
    }
  };

  // ⭐ Chatı tam təmizləmək üçün
  const clearChat = () => {
    setMessages([]);
    setAttachedLog(null);
  };

  const value = {
    messages,
    sendMessage,
    attachedLog,
    setAttachedLog,
    clearChat,          // <- context-ə əlavə
  };

  return (
    <AssistantContext.Provider value={value}>
      {children}
      <SecurityAssistantWidget
        messages={messages}
        onSend={sendMessage}
        attachedLog={attachedLog}
        onClear={clearChat}   // <- widget-ə prop kimi veririk
      />
    </AssistantContext.Provider>
  );
}

export function useAssistant() {
  return useContext(AssistantContext);
}
