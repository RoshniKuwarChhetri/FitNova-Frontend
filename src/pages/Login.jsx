import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { saveAuth } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const data = await login(form);
      if (data.token) {
        saveAuth(data.token, data.user);
        navigate("/");
      } else {
        setError(data.error || "Invalid email or password");
      }
    } catch {
      setError("Could not connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20,
    }}>
      {/* bg glow */}
      <div style={{ position: "fixed", top: "20%", left: "30%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(79,124,255,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "10%", right: "20%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(123,94,167,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div className="fade-in" style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, margin: "0 auto 16px",
          }}>⚡</div>
          <h1 style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 28, letterSpacing: "-0.5px" }}>Welcome back</h1>
          <p style={{ color: "var(--text2)", marginTop: 6, fontSize: 14 }}>Sign in to your FitNova account</p>
        </div>

        {/* Card */}
        <div style={{
          background: "var(--bg2)", border: "1px solid var(--border)",
          borderRadius: "var(--r)", padding: 32, boxShadow: "var(--shadow)",
        }}>
          <form onSubmit={handleSubmit}>
            <Field label="Email" type="email" value={form.email}
              onChange={v => setForm(p => ({ ...p, email: v }))} placeholder="you@example.com" />
            <Field label="Password" type="password" value={form.password}
              onChange={v => setForm(p => ({ ...p, password: v }))} placeholder="••••••••" />

            {error && (
              <div style={{ background: "rgba(255,79,106,0.1)", border: "1px solid rgba(255,79,106,0.3)", borderRadius: "var(--r2)", padding: "10px 14px", fontSize: 13, color: "var(--red)", marginBottom: 16 }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              width: "100%", padding: "13px", borderRadius: "var(--r2)",
              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              border: "none", color: "#fff", fontWeight: 600, fontSize: 15,
              opacity: loading ? 0.7 : 1, transition: "opacity 0.2s",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Signing in...</> : "Sign In"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", marginTop: 20, color: "var(--text2)", fontSize: 14 }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "var(--accent)", fontWeight: 600 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, type, value, onChange, placeholder }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text2)", marginBottom: 6 }}>{label}</label>
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        required
        style={{
          width: "100%", padding: "11px 14px", borderRadius: "var(--r2)",
          background: "var(--bg3)", border: "1px solid var(--border)",
          color: "var(--text)", fontSize: 14, outline: "none", transition: "border-color 0.2s",
        }}
        onFocus={e => e.target.style.borderColor = "var(--accent)"}
        onBlur={e => e.target.style.borderColor = "var(--border)"}
      />
    </div>
  );
}
