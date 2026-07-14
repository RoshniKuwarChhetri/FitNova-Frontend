import { useState, useRef, useEffect } from "react";
import { askAI } from "../api/api";

const SUGGESTIONS = [
  "How many rest days should I take per week?",
  "What should I eat before a morning run?",
  "How do I prevent knee pain when running?",
  "What is the best workout for weight loss?",
  "How long should a beginner workout session be?",
  "What is the difference between HIIT and cardio?",
];

export default function AskAI() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I'm your FitNova AI assistant powered by Gemini. Ask me anything about fitness, workouts, nutrition, or recovery!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (question) => {
    const q = question || input.trim();
    if (!q) return;
    setInput("");
    setMessages(p => [...p, { role: "user", text: q }]);
    setLoading(true);
    try {
      const reply = await askAI(q);
      setMessages(p => [...p, { role: "ai", text: reply || "Sorry, I couldn't get a response. Please try again." }]);
    } catch {
      setMessages(p => [...p, { role: "ai", text: "Could not connect to the server. Make sure the backend is running." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", maxWidth: 760, padding: "0 36px" }}>
      {/* Header */}
      <div style={{ paddingTop: 32, paddingBottom: 20, borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        <div style={{ fontSize: 13, color: "var(--accent3)", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>Gemini AI</div>
        <h1 style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 30, letterSpacing: "-0.5px" }}>Ask AI</h1>
        <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>Ask any fitness, nutrition, or recovery question — no login required</p>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", paddingTop: 20, paddingBottom: 12 }}>
        {messages.map((m, i) => (
          <div key={i} className="fade-in" style={{
            display: "flex", gap: 12, marginBottom: 16,
            flexDirection: m.role === "user" ? "row-reverse" : "row",
            alignItems: "flex-start",
          }}>
            {/* Avatar */}
            <div style={{
              width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
              background: m.role === "user"
                ? "linear-gradient(135deg, var(--accent), var(--accent2))"
                : "linear-gradient(135deg, rgba(0,229,160,0.3), rgba(79,124,255,0.2))",
              border: `1px solid ${m.role === "user" ? "rgba(79,124,255,0.4)" : "rgba(0,229,160,0.3)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14,
            }}>
              {m.role === "user" ? "👤" : "✦"}
            </div>

            {/* Bubble */}
            <div style={{
              maxWidth: "78%", padding: "12px 16px",
              borderRadius: m.role === "user" ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
              background: m.role === "user" ? "linear-gradient(135deg, var(--accent), var(--accent2))" : "var(--bg2)",
              border: m.role === "user" ? "none" : "1px solid var(--border)",
              fontSize: 14, lineHeight: 1.7,
              color: m.role === "user" ? "#fff" : "var(--text)",
              whiteSpace: "pre-wrap",
            }}>
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, rgba(0,229,160,0.3), rgba(79,124,255,0.2))", border: "1px solid rgba(0,229,160,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>✦</div>
            <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "4px 14px 14px 14px", padding: "12px 16px", display: "flex", gap: 5 }}>
              {[0, 1, 2].map(i => (
                <div key={i} className="pulse" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent3)", animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div style={{ flexShrink: 0, paddingBottom: 12 }}>
          <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 8, fontWeight: 500 }}>Try asking:</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => send(s)} style={{
                padding: "6px 12px", borderRadius: 20,
                background: "var(--bg2)", border: "1px solid var(--border)",
                color: "var(--text2)", fontSize: 12, cursor: "pointer", transition: "all 0.2s",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text2)"; }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{ flexShrink: 0, paddingBottom: 28, paddingTop: 8 }}>
        <div style={{ display: "flex", gap: 10, background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "8px 8px 8px 16px", transition: "border-color 0.2s" }}
          onFocus={() => {}} >
          <input
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask anything about fitness, nutrition, recovery..."
            style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "var(--text)", fontSize: 14 }}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} style={{
            padding: "9px 18px", borderRadius: 8,
            background: input.trim() ? "linear-gradient(135deg, var(--accent), var(--accent2))" : "var(--bg3)",
            border: "none", color: input.trim() ? "#fff" : "var(--text3)",
            fontWeight: 600, fontSize: 13, transition: "all 0.2s",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : "Send ↑"}
          </button>
        </div>
        <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 6, textAlign: "center" }}>Press Enter to send · Powered by Google Gemini</div>
      </div>
    </div>
  );
}
