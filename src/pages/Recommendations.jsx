import { useState, useEffect } from "react";
import { getMyRecommendations } from "../api/api";

export default function Recommendations() {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    getMyRecommendations()
      .then(d => setRecs(Array.isArray(d) ? d.slice().reverse() : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ padding: "32px 36px", maxWidth: 820 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, color: "var(--yellow)", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>Powered by Gemini AI</div>
        <h1 style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 30, letterSpacing: "-0.5px" }}>AI Recommendations</h1>
        <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>Personalised advice generated after every workout</p>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", paddingTop: 80 }}>
          <div className="spinner" style={{ width: 28, height: 28, margin: "0 auto 10px" }} />
          <div style={{ color: "var(--text3)", fontSize: 13 }}>Loading recommendations...</div>
        </div>
      ) : recs.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✦</div>
          <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 20, marginBottom: 8 }}>No recommendations yet</div>
          <div style={{ color: "var(--text2)", fontSize: 14 }}>Log your first workout and AI will automatically generate advice</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {recs.map((rec, i) => (
            <RecCard key={rec.id} rec={rec} index={recs.length - i} expanded={expanded === rec.id} onToggle={() => setExpanded(p => p === rec.id ? null : rec.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function RecCard({ rec, index, expanded, onToggle }) {
  const date = rec.createdAt ? new Date(rec.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  const preview = rec.recommendation?.slice(0, 160) + (rec.recommendation?.length > 160 ? "..." : "");

  return (
    <div className="fade-in" style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", overflow: "hidden", transition: "border-color 0.2s" }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border2)"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
    >
      {/* Card header */}
      <div onClick={onToggle} style={{ padding: "18px 20px", cursor: "pointer", display: "flex", alignItems: "flex-start", gap: 14 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: "linear-gradient(135deg, rgba(255,202,58,0.2), rgba(255,140,66,0.15))",
          border: "1px solid rgba(255,202,58,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
        }}>✦</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: "var(--text3)", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 4, padding: "2px 8px", fontFamily: "monospace" }}>#{index}</span>
            <span style={{ fontSize: 12, color: "var(--text3)" }}>{date}</span>
          </div>
          <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>
            {expanded ? rec.recommendation : preview}
          </div>
        </div>
        <div style={{ color: "var(--text3)", fontSize: 14, flexShrink: 0, transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</div>
      </div>

      {/* Expanded details */}
      {expanded && (rec.improvements?.length > 0 || rec.suggestions?.length > 0 || rec.safety?.length > 0) && (
        <div style={{ padding: "0 20px 18px", borderTop: "1px solid var(--border)", paddingTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
          <ListSection title="💪 Improvements" items={rec.improvements} color="var(--accent)" />
          <ListSection title="🎯 Suggestions" items={rec.suggestions} color="var(--accent3)" />
          <ListSection title="⚠️ Safety Tips" items={rec.safety} color="var(--yellow)" />
        </div>
      )}
    </div>
  );
}

function ListSection({ title, items, color }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color, marginBottom: 8 }}>{title}</div>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {items.map((item, i) => (
          <li key={i} style={{ display: "flex", gap: 8, marginBottom: 6, fontSize: 12, color: "var(--text2)", lineHeight: 1.5 }}>
            <span style={{ color, flexShrink: 0 }}>→</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
