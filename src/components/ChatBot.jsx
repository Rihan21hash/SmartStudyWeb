import { useEffect, useRef, useState } from "react";
import { askAI, askAIStream } from "../api/ai";
import ReactMarkdown from "react-markdown";

export default function ChatBot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      text: "Hello! I am Smarty. Ask me anything about studying or programming.",
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [streaming, setStreaming] = useState(false);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || streaming) return;

    const userMessageId = Date.now();
    const assistantMessageId = userMessageId + 1;

    // Add user + empty assistant message immediately
    setMessages((prev) => [
      ...prev,
      { id: userMessageId, role: "user", text: trimmed },
      { id: assistantMessageId, role: "assistant", text: "" },
    ]);

    setInputValue("");
    setStreaming(true);

    const prompt = `You are SmartStudy AI assistant. Be concise, clear, and helpful.

Question: ${trimmed}`;

    // AbortController for cancel support
    abortControllerRef.current = new AbortController();

    try {
      let fullResponse = "";

      await askAIStream(
        prompt,
        (token) => {
          // Append token to the last assistant message
          fullResponse += token;
          setMessages((prev) => {
            if (!prev.length) return prev;
            const lastIndex = prev.length - 1;
            const last = prev[lastIndex];
            if (last.role !== "assistant") return prev;
            const updated = [...prev];
            updated[lastIndex] = { ...last, text: fullResponse };
            return updated;
          });
        },
        (error) => {
          console.error("Streaming error:", error);
          setMessages((prev) => {
            if (!prev.length) return prev;
            const lastIndex = prev.length - 1;
            const last = prev[lastIndex];
            if (last.role !== "assistant") return prev;
            const updated = [...prev];
            updated[lastIndex] = {
              ...last,
              role: "assistant",
              text: `AI Error: ${error.message || "Failed to get response"}`,
            };
            return updated;
          });
        },
        abortControllerRef.current
      );

      // Final cleanup: strip any echoed instructions
      setMessages((prev) => {
        if (!prev.length) return prev;
        const lastIndex = prev.length - 1;
        const last = prev[lastIndex];
        if (last.role !== "assistant") return prev;
        const cleaned = fullResponse
          .replace(/You are[\s\S]*?User Question:/i, "")
          .trim();
        const updated = [...prev];
        updated[lastIndex] = { ...last, text: cleaned };
        return updated;
      });
    } catch (err) {
      if (err.name === "AbortError") {
        return;
      }

      console.error("Streaming error, falling back to direct AI call:", err);

      try {
        const fallbackResponse = await askAI(prompt);
        setMessages((prev) => {
          if (!prev.length) return prev;
          const lastIndex = prev.length - 1;
          const last = prev[lastIndex];
          if (last.role !== "assistant") return prev;
          const updated = [...prev];
          updated[lastIndex] = {
            ...last,
            text: fallbackResponse,
          };
          return updated;
        });
      } catch (fallbackErr) {
        console.error("Fallback AI error:", fallbackErr);
        setMessages((prev) => {
          if (!prev.length) return prev;
          const lastIndex = prev.length - 1;
          const last = prev[lastIndex];
          if (last.role !== "assistant") return prev;
          const updated = [...prev];
          updated[lastIndex] = {
            ...last,
            role: "assistant",
            text: "AI Error: Local AI server not reachable. Please start the backend and AI model, then try again.",
          };
          return updated;
        });
      }
    } finally {
      setStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setStreaming(false);
    }
  };

  return (
    <div className="chatbot-card">
      <h3>Good Morning!</h3>

      <div className="chat-messages">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`chat-message ${
              m.role === "user"
                ? "user-message"
                : m.role === "assistant"
                ? "bot-message"
                : "error-message"
            }`}
          >
            <div className="message-content">
              {m.role === "assistant" ? (
                <>
                  <ReactMarkdown>{m.text}</ReactMarkdown>
                  {streaming && m === messages[messages.length - 1] && (
                    <span className="streaming-cursor">▋</span>
                  )}
                </>
              ) : (
                m.text
              )}
            </div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="chat-input-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask me..."
          className="chat-input"
          disabled={streaming}
        />
        {streaming ? (
          <button
            type="button"
            onClick={handleCancel}
            className="chat-cancel-btn"
          >
            Cancel
          </button>
        ) : (
          <button type="submit" disabled={streaming} className="chat-send-btn">
            Send
          </button>
        )}
      </form>
    </div>
  );
}
