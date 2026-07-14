import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { login } from "../api/api";

export default function Register() {
  const [form, setForm] = useState({
    name: "", email: "", password: "",
    age: "", weight: "", height: "", fitnessGoal: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { saveAuth } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (v) => setForm(p => ({ ...p, [key]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = {
        ...form,
        age: form.age ? Number(form.age) : null,
        weight: form.weight ? Number(form.weight) : null,
        height: form.height ? Number(form.height) : null,
      };
      const data = await register(payload);
      if (data.id) {
        // auto-login after register
        const loginData = await login({ email: form.email, password: form.password });
        if (loginData.token) { saveAuth(loginData.token, loginData.user); navigate("/"); }
      } else {
        setError(data.error || "Registration failed. Email may already be taken.");
      }
    } catch {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div style={{ position: "fixed", top: "10%", right: "20%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,229,160,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div className="fade-in" style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg, var(--accent3), var(--accent))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 16px" }}>✦</div>
          <h1 style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 28, letterSpacing: "-0.5px" }}>Create your account</h1>
          <p style={{ color: "var(--text2)", marginTop: 6, fontSize: 14 }}>Start your AI-powered fitness journey</p>
        </div>

        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: 32, boxShadow: "var(--shadow)" }}>
          <form onSubmit={handleSubmit}>
            {/* Basic */}
            <SectionLabel>Account Details</SectionLabel>
            <Row>
              <Field label="Full Name" value={form.name} onChange={set("name")} placeholder="Roshni Chhetri" />
              <Field label="Email" type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" />
            </Row>
            <Field label="Password" type="password" value={form.password} onChange={set("password")} placeholder="••••••••" />

            {/* Profile */}
            <SectionLabel style={{ marginTop: 8 }}>Your Profile <span style={{ color: "var(--text3)", fontWeight: 400 }}>(optional, improves AI advice)</span></SectionLabel>
            <Row>
              <Field label="Age" type="number" value={form.age} onChange={set("age")} placeholder="22" />
              <Field label="Weight (kg)" type="number" value={form.weight} onChange={set("weight")} placeholder="58" />
              <Field label="Height (cm)" type="number" value={form.height} onChange={set("height")} placeholder="163" />
            </Row>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>Fitness Goal</label>
              <select
                value={form.fitnessGoal} onChange={e => set("fitnessGoal")(e.target.value)}
                style={{ width: "100%", padding: "11px 14px", borderRadius: "var(--r2)", background: "var(--bg3)", border: "1px solid var(--border)", color: form.fitnessGoal ? "var(--text)" : "var(--text3)", fontSize: 14, outline: "none" }}
                onFocus={e => e.target.style.borderColor = "var(--accent)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              >
                <option value="">Select a goal...</option>
                <option value="weight loss">Weight Loss</option>
                <option value="muscle gain">Muscle Gain</option>
                <option value="improve stamina">Improve Stamina</option>
                <option value="general fitness">General Fitness</option>
                <option value="stress relief">Stress Relief</option>
                <option value="marathon training">Marathon Training</option>
              </select>
            </div>

            {error && (
              <div style={{ background: "rgba(255,79,106,0.1)", border: "1px solid rgba(255,79,106,0.3)", borderRadius: "var(--r2)", padding: "10px 14px", fontSize: 13, color: "var(--red)", marginBottom: 16 }}>{error}</div>
            )}

            <button type="submit" disabled={loading} style={{
              width: "100%", padding: "13px", borderRadius: "var(--r2)",
              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              border: "none", color: "#fff", fontWeight: 600, fontSize: 15,
              opacity: loading ? 0.7 : 1, transition: "opacity 0.2s",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Creating account...</> : "Create Account"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", marginTop: 20, color: "var(--text2)", fontSize: 14 }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function SectionLabel({ children, style }) {
  return <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 12, ...style }}>{children}</div>;
}

function Row({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(${children.length || 1}, 1fr)`, gap: 12, marginBottom: 0 }}>{children}</div>;
}

function Field({ label, type = "text", value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>{label}</label>
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        style={{ width: "100%", padding: "11px 14px", borderRadius: "var(--r2)", background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--text)", fontSize: 14, outline: "none", transition: "border-color 0.2s" }}
        onFocus={e => e.target.style.borderColor = "var(--accent)"}
        onBlur={e => e.target.style.borderColor = "var(--border)"}
      />
    </div>
  );
}
