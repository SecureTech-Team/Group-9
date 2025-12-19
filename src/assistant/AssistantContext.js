import React, { createContext, useContext, useState } from "react";
import SecurityAssistantWidget from "./SecurityAssistantWidget";
import { API_BASE } from "../config";

const AssistantContext = createContext(null);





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
      } catch {
        data = {};
      }

      if (!res.ok) {
        const errText =
          data.reply ||
          `AI server error: HTTP ${res.status}. Backend loglarını yoxla.`;
        setMessages((prev) => [...prev, { role: "assistant", content: errText }]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "Boş cavab gəldi." },
      ]);
    } catch (err) {
      console.error("AI request failed:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "AI serverə çatmaq olmur (network / CORS). Backend URL və şəbəkəni yoxla.",
        },
      ]);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setAttachedLog(null);
  };

  const value = {
    messages,
    sendMessage,
    attachedLog,
    setAttachedLog,
    clearChat,
  };

  return (
    <AssistantContext.Provider value={value}>
      {children}
      <SecurityAssistantWidget
        messages={messages}
        onSend={sendMessage}
        attachedLog={attachedLog}
        onClear={clearChat}
      />
    </AssistantContext.Provider>
  );
}

export function useAssistant() {
  return useContext(AssistantContext);
}
