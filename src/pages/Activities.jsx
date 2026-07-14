import { useState, useEffect } from "react";
import { getActivities, createActivity, updateActivity, deleteActivity } from "../api/api";

const TYPES = ["RUNNING","WALKING","CYCLING","SWIMMING","WEIGHT_TRAINING","YOGA","HIIT","CARDIO","STRETCHING","OTHER"];
const TYPE_ICONS = { RUNNING:"🏃",WALKING:"🚶",CYCLING:"🚴",YOGA:"🧘",HIIT:"🔥",SWIMMING:"🏊",WEIGHT_TRAINING:"🏋️",CARDIO:"💓",STRETCHING:"🤸",OTHER:"⚡" };
const TYPE_COLORS = { RUNNING:"#4f7cff",WALKING:"#00e5a0",CYCLING:"#ffca3a",YOGA:"#ff4f6a",HIIT:"#ff8c42",SWIMMING:"#7b5ea7",WEIGHT_TRAINING:"#e879f9",CARDIO:"#22d3ee",STRETCHING:"#86efac",OTHER:"#94a3b8" };

const EMPTY_FORM = { type:"RUNNING", duration:"", caloriesBurned:"", additionalMetrics:"" };

export default function Activities() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = () => {
    setLoading(true);
    getActivities().then(d => { setActivities(Array.isArray(d) ? d : []); setLoading(false); });
  };
  useEffect(load, []);

  const openAdd = () => { setEditTarget(null); setForm(EMPTY_FORM); setError(""); setShowModal(true); };
  const openEdit = (a) => {
    setEditTarget(a);
    setForm({ type: a.type, duration: a.duration, caloriesBurned: a.caloriesBurned, additionalMetrics: a.additionalMetrics ? JSON.stringify(a.additionalMetrics) : "" });
    setError(""); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      let metrics = null;
      if (form.additionalMetrics.trim()) {
        try { metrics = JSON.parse(form.additionalMetrics); } catch { setError("Additional metrics must be valid JSON e.g. {\"pace\":\"6 min/km\"}"); setSaving(false); return; }
      }
      const payload = { type: form.type, duration: Number(form.duration), caloriesBurned: Number(form.caloriesBurned), additionalMetrics: metrics };
      let result;
      if (editTarget) {
        result = await updateActivity(editTarget.id, payload);
      } else {
        result = await createActivity(payload);
      }
      if (result?.id) {
        setShowModal(false); load();
        setSuccess(editTarget ? "Activity updated!" : "Workout logged! AI recommendation is being generated...");
        setTimeout(() => setSuccess(""), 4000);
      } else {
        setError(result?.error || "Something went wrong.");
      }
    } catch { setError("Could not connect to server."); } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this activity? This will also delete its AI recommendations.")) return;
    setDeleting(id);
    await deleteActivity(id);
    load(); setDeleting(null);
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: 900 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 13, color: "var(--accent)", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>Track</div>
          <h1 style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 30, letterSpacing: "-0.5px" }}>My Activities</h1>
          <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>Log workouts and get instant AI recommendations</p>
        </div>
        <button onClick={openAdd} style={{
          padding: "11px 22px", borderRadius: "var(--r2)",
          background: "linear-gradient(135deg, var(--accent), var(--accent2))",
          border: "none", color: "#fff", fontWeight: 600, fontSize: 14,
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Log Workout
        </button>
      </div>

      {success && (
        <div className="fade-in" style={{ background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.3)", borderRadius: "var(--r2)", padding: "12px 16px", fontSize: 13, color: "var(--accent3)", marginBottom: 16 }}>
          ✓ {success}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", paddingTop: 80 }}><div className="spinner" style={{ width: 28, height: 28, margin: "0 auto 10px" }} /><div style={{ color: "var(--text3)", fontSize: 13 }}>Loading...</div></div>
      ) : activities.length === 0 ? (
        <EmptyState onAdd={openAdd} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {activities.map(a => (
            <ActivityCard key={a.id} activity={a} onEdit={() => openEdit(a)} onDelete={() => handleDelete(a.id)} deleting={deleting === a.id} />
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editTarget ? "Edit Activity" : "Log New Workout"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSave}>
            {/* Type grid */}
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Activity Type</label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
                {TYPES.map(t => (
                  <button key={t} type="button" onClick={() => setForm(p => ({ ...p, type: t }))}
                    style={{
                      padding: "10px 6px", borderRadius: "var(--r2)", border: `1px solid ${form.type === t ? TYPE_COLORS[t] : "var(--border)"}`,
                      background: form.type === t ? `${TYPE_COLORS[t]}18` : "var(--bg3)",
                      color: form.type === t ? TYPE_COLORS[t] : "var(--text2)",
                      fontSize: 11, fontWeight: form.type === t ? 700 : 400,
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 4, cursor: "pointer", transition: "all 0.15s",
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{TYPE_ICONS[t]}</span>
                    <span style={{ lineHeight: 1.2, textAlign: "center" }}>{t.replace(/_/g," ")}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <FormField label="Duration (minutes)" type="number" value={form.duration} onChange={v => setForm(p => ({ ...p, duration: v }))} placeholder="45" required min="1" />
              <FormField label="Calories Burned" type="number" value={form.caloriesBurned} onChange={v => setForm(p => ({ ...p, caloriesBurned: v }))} placeholder="380" required min="0" />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Additional Metrics <span style={{ color: "var(--text3)", fontWeight: 400 }}>(JSON, optional)</span></label>
              <input
                value={form.additionalMetrics} onChange={e => setForm(p => ({ ...p, additionalMetrics: e.target.value }))}
                placeholder='{"pace":"6 min/km","distance":"7.5km"}'
                style={{ width: "100%", padding: "11px 14px", borderRadius: "var(--r2)", background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)", fontSize: 13, fontFamily: "monospace", outline: "none" }}
                onFocus={e => e.target.style.borderColor = "var(--accent)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
              <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>
                Examples: {`{"pace":"6 min/km"}`} or {`{"laps":20}`} or {`{"sets":4,"reps":12}`}
              </div>
            </div>

            {error && <div style={{ background: "rgba(255,79,106,0.1)", border: "1px solid rgba(255,79,106,0.3)", borderRadius: "var(--r2)", padding: "10px 14px", fontSize: 13, color: "var(--red)", marginBottom: 14 }}>{error}</div>}

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setShowModal(false)} style={{ padding: "10px 20px", borderRadius: "var(--r2)", background: "transparent", border: "1px solid var(--border)", color: "var(--text2)", fontSize: 14 }}>Cancel</button>
              <button type="submit" disabled={saving} style={{ padding: "10px 24px", borderRadius: "var(--r2)", background: "linear-gradient(135deg, var(--accent), var(--accent2))", border: "none", color: "#fff", fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 8, opacity: saving ? 0.7 : 1 }}>
                {saving ? <><span className="spinner" style={{ width: 14, height: 14 }} />{editTarget ? "Updating..." : "Saving..."}</> : editTarget ? "Update" : "Log Workout"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function ActivityCard({ activity, onEdit, onDelete, deleting }) {
  const icon = TYPE_ICONS[activity.type] || "⚡";
  const color = TYPE_COLORS[activity.type] || "#94a3b8";
  const metrics = activity.additionalMetrics ? Object.entries(activity.additionalMetrics) : [];

  return (
    <div className="fade-in" style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "18px 20px", transition: "border-color 0.2s" }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border2)"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}18`, border: `1px solid ${color}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{icon}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 16 }}>{activity.type?.replace(/_/g, " ")}</span>
            <span style={{ fontSize: 11, color, background: `${color}15`, border: `1px solid ${color}30`, borderRadius: 20, padding: "2px 8px", fontWeight: 600 }}>{activity.duration} min</span>
          </div>
          <div style={{ display: "flex", gap: 16, fontSize: 13, color: "var(--text2)" }}>
            <span>🔥 {activity.caloriesBurned} kcal</span>
            {activity.startedAt && <span>📅 {new Date(activity.startedAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}</span>}
          </div>
          {metrics.length > 0 && (
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              {metrics.map(([k, v]) => (
                <span key={k} style={{ fontSize: 11, color: "var(--text3)", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 6, padding: "2px 8px", fontFamily: "monospace" }}>
                  {k}: {String(v)}
                </span>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <IconBtn onClick={onEdit} title="Edit">✎</IconBtn>
          <IconBtn onClick={onDelete} title="Delete" danger loading={deleting}>✕</IconBtn>
        </div>
      </div>
    </div>
  );
}

function IconBtn({ onClick, children, title, danger, loading }) {
  return (
    <button onClick={onClick} title={title} disabled={loading} style={{
      width: 32, height: 32, borderRadius: 8, border: `1px solid ${danger ? "rgba(255,79,106,0.3)" : "var(--border)"}`,
      background: danger ? "rgba(255,79,106,0.08)" : "var(--bg3)",
      color: danger ? "var(--red)" : "var(--text2)", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center",
      transition: "all 0.2s",
    }}>
      {loading ? <span className="spinner" style={{ width: 12, height: 12 }} /> : children}
    </button>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div style={{ textAlign: "center", padding: "80px 20px" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🏃</div>
      <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 20, marginBottom: 8 }}>No workouts yet</div>
      <div style={{ color: "var(--text2)", fontSize: 14, marginBottom: 24 }}>Log your first activity and get instant AI recommendations</div>
      <button onClick={onAdd} style={{ padding: "12px 28px", borderRadius: "var(--r2)", background: "linear-gradient(135deg, var(--accent), var(--accent2))", border: "none", color: "#fff", fontWeight: 600, fontSize: 14 }}>
        Log First Workout
      </button>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
      <div className="fade-in" style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: 28, width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 20 }}>{title}</div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 6, border: "1px solid var(--border)", background: "transparent", color: "var(--text2)", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormField({ label, type, value, onChange, placeholder, required, min }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input type={type} value={value} placeholder={placeholder} required={required} min={min}
        onChange={e => onChange(e.target.value)}
        style={{ width: "100%", padding: "11px 14px", borderRadius: "var(--r2)", background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)", fontSize: 14, outline: "none" }}
        onFocus={e => e.target.style.borderColor = "var(--accent)"}
        onBlur={e => e.target.style.borderColor = "var(--border)"}
      />
    </div>
  );
}

const labelStyle = { display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 };
