import { useState, useEffect } from "react";
import { getStats, getActivities, getMyRecommendations } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { RadialBarChart, RadialBar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

const TYPE_COLORS = {
  RUNNING: "#4f7cff", WALKING: "#00e5a0", CYCLING: "#ffca3a",
  YOGA: "#ff4f6a", HIIT: "#ff8c42", SWIMMING: "#7b5ea7",
  WEIGHT_TRAINING: "#e879f9", CARDIO: "#22d3ee", STRETCHING: "#86efac", OTHER: "#94a3b8",
};
const TYPE_ICONS = {
  RUNNING: "🏃", WALKING: "🚶", CYCLING: "🚴", YOGA: "🧘",
  HIIT: "🔥", SWIMMING: "🏊", WEIGHT_TRAINING: "🏋️", CARDIO: "💓",
  STRETCHING: "🤸", OTHER: "⚡",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getStats(), getActivities(), getMyRecommendations()])
      .then(([s, a, r]) => {
        setStats(s); setActivities(Array.isArray(a) ? a : []);
        setRecs(Array.isArray(r) ? r : []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const recent = activities.slice(0, 5);
  const latestRec = recs[recs.length - 1];

  const pieData = [
    { name: "Running",   value: stats?.totalRunning || 0,    color: TYPE_COLORS.RUNNING },
    { name: "Walking",   value: stats?.totalWalking || 0,    color: TYPE_COLORS.WALKING },
    { name: "Cycling",   value: stats?.totalCycling || 0,    color: TYPE_COLORS.CYCLING },
    { name: "Yoga",      value: stats?.totalYoga || 0,       color: TYPE_COLORS.YOGA },
    { name: "Other",     value: stats?.totalOtherActivities || 0, color: TYPE_COLORS.OTHER },
  ].filter(d => d.value > 0);

  const statCards = [
    { label: "Total Workouts",    value: stats?.totalActivities ?? 0,       unit: "",       color: "var(--accent)",  icon: "⚡" },
    { label: "Calories Burned",   value: stats?.totalCaloriesBurned ?? 0,   unit: "kcal",   color: "var(--red)",     icon: "🔥" },
    { label: "Total Duration",    value: stats?.totalDurationMinutes ?? 0,  unit: "min",    color: "var(--accent3)", icon: "⏱" },
    { label: "AI Recommendations",value: recs.length,                       unit: "",       color: "var(--yellow)",  icon: "✦" },
  ];

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1100, animation: "fadeIn 0.4s ease" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 13, color: "var(--accent3)", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>Welcome back</div>
        <h1 style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 32, letterSpacing: "-0.5px" }}>
          {user?.name?.split(" ")[0]}'s Dashboard
        </h1>
        {user?.fitnessGoal && (
          <div style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(79,124,255,0.08)", border: "1px solid rgba(79,124,255,0.2)", borderRadius: 20, padding: "4px 12px", fontSize: 12, color: "var(--accent)" }}>
            🎯 Goal: {user.fitnessGoal}
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        {statCards.map(({ label, value, unit, color, icon }) => (
          <div key={label} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "22px 20px", transition: "border-color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border2)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
          >
            <div style={{ fontSize: 22, marginBottom: 10 }}>{icon}</div>
            <div style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: 28, color, marginBottom: 4 }}>
              {Number(value).toLocaleString()} <span style={{ fontSize: 14, fontWeight: 400, color: "var(--text2)" }}>{unit}</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--text3)", fontWeight: 500 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Charts + Recent row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Pie chart */}
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "24px" }}>
          <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Activity Breakdown</div>
          {pieData.length > 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {pieData.map(({ name, value, color }) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: "var(--text2)" }}>{name}</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyHint text="Log your first workout to see breakdown" />
          )}
        </div>

        {/* Latest AI Advice */}
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "24px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 16 }}>✦</span>
            <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 16 }}>Latest AI Advice</div>
          </div>
          {latestRec ? (
            <div style={{ flex: 1, overflow: "hidden" }}>
              <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 8, WebkitBoxOrient: "vertical" }}>
                {latestRec.recommendation}
              </div>
              <div style={{ marginTop: 14, fontSize: 11, color: "var(--text3)" }}>
                {new Date(latestRec.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </div>
            </div>
          ) : (
            <EmptyHint text="Your AI recommendations will appear here after your first workout" />
          )}
        </div>
      </div>

      {/* Recent Activities */}
      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--r)", padding: "24px" }}>
        <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: 16, marginBottom: 18 }}>Recent Workouts</div>
        {recent.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recent.map((a) => (
              <ActivityRow key={a.id} activity={a} />
            ))}
          </div>
        ) : (
          <EmptyHint text="No workouts yet. Log your first activity!" />
        )}
      </div>
    </div>
  );
}

function ActivityRow({ activity }) {
  const icon = TYPE_ICONS[activity.type] || "⚡";
  const color = TYPE_COLORS[activity.type] || "#94a3b8";
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 14,
      padding: "12px 14px", borderRadius: "var(--r2)",
      background: "var(--bg3)", border: "1px solid var(--border)",
      transition: "border-color 0.2s",
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "var(--border2)"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
    >
      <div style={{ width: 38, height: 38, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{activity.type?.replace(/_/g, " ")}</div>
        <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>
          {activity.startedAt ? new Date(activity.startedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 14, fontWeight: 600, color }}>{activity.duration} min</div>
        <div style={{ fontSize: 12, color: "var(--text3)" }}>{activity.caloriesBurned} kcal</div>
      </div>
    </div>
  );
}

function EmptyHint({ text }) {
  return <div style={{ textAlign: "center", padding: "32px 20px", color: "var(--text3)", fontSize: 13 }}>{text}</div>;
}

function PageLoader() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
      <div style={{ textAlign: "center" }}>
        <div className="spinner" style={{ width: 32, height: 32, margin: "0 auto 12px" }} />
        <div style={{ color: "var(--text3)", fontSize: 13 }}>Loading your dashboard...</div>
      </div>
    </div>
  );
}
