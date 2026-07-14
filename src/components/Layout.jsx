import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const nav = [
  { to: "/",              label: "Dashboard",      icon: "⊞" },
  { to: "/activities",    label: "Activities",     icon: "⚡" },
  { to: "/recommendations",label: "AI Advice",    icon: "✦" },
  { to: "/ask",           label: "Ask AI",         icon: "◎" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside style={{
        width: 240, background: "var(--bg2)", borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column", position: "fixed",
        top: 0, left: 0, height: "100vh", zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, flexShrink: 0,
            }}>⚡</div>
            <div>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 18, letterSpacing: "-0.5px" }}>FitNova</div>
              <div style={{ fontSize: 10, color: "var(--accent3)", fontWeight: 500, letterSpacing: "1px", textTransform: "uppercase" }}>AI Powered</div>
            </div>
          </div>
        </div>

        {/* User pill */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
          <div style={{
            background: "var(--bg3)", border: "1px solid var(--border)",
            borderRadius: "var(--r2)", padding: "10px 14px",
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700, flexShrink: 0,
            }}>
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user?.name || "User"}
              </div>
              <div style={{ fontSize: 11, color: "var(--text3)" }}>{user?.fitnessGoal || "Fitness Enthusiast"}</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 12px" }}>
          {nav.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              style={({ isActive }) => ({
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 14px", borderRadius: "var(--r2)", marginBottom: 4,
                color: isActive ? "#fff" : "var(--text2)",
                background: isActive ? "linear-gradient(135deg, rgba(79,124,255,0.2), rgba(123,94,167,0.15))" : "transparent",
                border: isActive ? "1px solid rgba(79,124,255,0.3)" : "1px solid transparent",
                fontWeight: isActive ? 600 : 400,
                fontSize: 14, transition: "all 0.2s",
                textDecoration: "none",
              })}
            >
              <span style={{ fontSize: 16 }}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: "16px 12px", borderTop: "1px solid var(--border)" }}>
          <button
            onClick={handleLogout}
            style={{
              width: "100%", padding: "10px 14px", borderRadius: "var(--r2)",
              background: "transparent", border: "1px solid var(--border)",
              color: "var(--text2)", fontSize: 14, display: "flex", alignItems: "center", gap: 10,
              transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--red)"; e.currentTarget.style.color = "var(--red)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text2)"; }}
          >
            <span>↩</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ marginLeft: 240, flex: 1, minHeight: "100vh", background: "var(--bg)" }}>
        <Outlet />
      </main>
    </div>
  );
}
