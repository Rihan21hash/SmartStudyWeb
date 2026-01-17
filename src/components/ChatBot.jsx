import { useState, useRef, useEffect } from "react";
import { askAI } from "../api/ai";
import ReactMarkdown from "react-markdown";

export default function ChatBot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      text: "Hello! I am Smarty. Ask me anything about studying or programming.",
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;

    const userText = inputValue.trim();

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), type: "user", text: userText },
    ]);

    setInputValue("");
    setLoading(true);

    const prompt = `You are SmartStudy AI, an all-in-one student assistant.

Behavior:
- Explain concepts clearly and practically.
- Help with science, programming, planning, and general doubts.
- Give step-by-step explanations when useful.
- Provide examples or code when asked.
- Suggest better approaches if the user is confused.

Style:
- Use paragraphs or bullet points when helpful.
- Do not force bullet points.
- Do not restrict answer length.
- Avoid repeating the question.

Tone:
- Friendly, simple, and focused on learning, not lecturing.

User Question:
${userText}
`;

    try {
      let reply = await askAI(prompt);

      // remove echoed instructions if model sends them back
      reply = reply.replace(/You are[\s\S]*?User Question:/i, "").trim();

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, type: "bot", text: reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          type: "error",
          text: "AI Error: failed to get response",
        },
      ]);
    } finally {
      setLoading(false);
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
              m.type === "user"
                ? "user-message"
                : m.type === "error"
                ? "error-message"
                : "bot-message"
            }`}
          >
            <div className="message-content">
              {m.type === "bot" ? <ReactMarkdown>{m.text}</ReactMarkdown> : m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-message bot-message">
            <div className="message-content">Smarty is thinking...</div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="chat-input-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask me..."
          className="chat-input"
          disabled={loading}
        />
        <button type="submit" disabled={loading} className="chat-send-btn">
          {loading ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}
