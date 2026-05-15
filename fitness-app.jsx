import { useState, useEffect, useRef } from "react";
import { LineChart, Line, BarChart, Bar, RadialBarChart, RadialBar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from "recharts";

// ─── THEME & CONSTANTS ───────────────────────────────────────────────────────
const COLORS = {
  bg: "#0a0a0f",
  bgCard: "#111118",
  bgCardHover: "#16161f",
  border: "#1e1e2e",
  borderHover: "#2a2a3e",
  neonGreen: "#00ff87",
  neonBlue: "#00d4ff",
  neonPurple: "#a855f7",
  neonPink: "#f472b6",
  textPrimary: "#f0f0ff",
  textSecondary: "#8888aa",
  textMuted: "#444466",
};

// ─── DUMMY DATA ───────────────────────────────────────────────────────────────
const weeklyCalories = [
  { day: "Mon", consumed: 1850, burned: 620 },
  { day: "Tue", consumed: 2100, burned: 780 },
  { day: "Wed", consumed: 1760, burned: 550 },
  { day: "Thu", consumed: 1920, burned: 840 },
  { day: "Fri", consumed: 2050, burned: 700 },
  { day: "Sat", consumed: 2300, burned: 920 },
  { day: "Sun", consumed: 1680, burned: 480 },
];

const macros = [
  { name: "Protein", value: 145, goal: 180, color: "#00ff87" },
  { name: "Carbs", value: 220, goal: 280, color: "#00d4ff" },
  { name: "Fat", value: 68, goal: 75, color: "#a855f7" },
  { name: "Fiber", value: 22, goal: 30, color: "#f472b6" },
];

const workoutHistory = [
  { week: "W1", strength: 3, cardio: 2, yoga: 1 },
  { week: "W2", strength: 4, cardio: 3, yoga: 2 },
  { week: "W3", strength: 2, cardio: 4, yoga: 1 },
  { week: "W4", strength: 5, cardio: 3, yoga: 3 },
  { week: "W5", strength: 4, cardio: 2, yoga: 2 },
  { week: "W6", strength: 5, cardio: 4, yoga: 3 },
];

const weightProgress = [
  { month: "Jan", weight: 88 }, { month: "Feb", weight: 86.5 },
  { month: "Mar", weight: 85 }, { month: "Apr", weight: 83.8 },
  { month: "May", weight: 82.2 }, { month: "Jun", weight: 81 },
];

const meals = [
  { id: 1, name: "Oatmeal + Berries", time: "07:30", calories: 380, protein: 12, carbs: 62, fat: 8, type: "breakfast" },
  { id: 2, name: "Chicken Salad", time: "12:45", calories: 520, protein: 45, carbs: 28, fat: 18, type: "lunch" },
  { id: 3, name: "Protein Shake", time: "15:00", calories: 220, protein: 30, carbs: 18, fat: 4, type: "snack" },
  { id: 4, name: "Salmon + Quinoa", time: "19:30", calories: 620, protein: 48, carbs: 52, fat: 22, type: "dinner" },
];

const exercises = [
  { id: 1, name: "Bench Press", sets: 4, reps: "8-10", weight: "80kg", muscles: "Chest", done: true },
  { id: 2, name: "Pull-ups", sets: 3, reps: "10-12", weight: "BW", muscles: "Back", done: true },
  { id: 3, name: "Squat", sets: 4, reps: "6-8", weight: "100kg", muscles: "Legs", done: false },
  { id: 4, name: "Shoulder Press", sets: 3, reps: "10", weight: "50kg", muscles: "Shoulders", done: false },
  { id: 5, name: "Deadlift", sets: 3, reps: "5", weight: "120kg", muscles: "Full Body", done: false },
];

const achievements = [
  { icon: "🔥", label: "7-Day Streak", unlocked: true },
  { icon: "💪", label: "100 Workouts", unlocked: true },
  { icon: "⚡", label: "Speed Demon", unlocked: true },
  { icon: "🏆", label: "Goal Crusher", unlocked: false },
  { icon: "🌟", label: "Elite Member", unlocked: false },
  { icon: "🎯", label: "Perfect Week", unlocked: false },
];

const aiMessages = [
  { role: "ai", text: "Good morning, Alex! Based on your sleep data (7.2h) and yesterday's workout, I recommend a moderate-intensity session today. Your recovery score is 82%. Ready to crush it? 💪" },
];

const PAGES = ["Dashboard", "Diet", "Workouts", "Analytics", "Goals", "AI Chat"];
const PAGE_ICONS = ["⚡", "🥗", "🏋️", "📊", "🎯", "🤖"];

// ─── UTILS ────────────────────────────────────────────────────────────────────
const pct = (val, goal) => Math.min(100, Math.round((val / goal) * 100));

function AnimatedNumber({ value, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.round(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <span>{display.toLocaleString()}</span>;
}

function RingProgress({ value, max, size = 80, stroke = 8, color = "#00ff87", label, sublabel }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pctVal = pct(value, max);
  const offset = circ - (pctVal / 100) * circ;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e1e2e" strokeWidth={stroke} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.textPrimary }}>{pctVal}%</span>
        </div>
      </div>
      {label && <span style={{ fontSize: 11, color: COLORS.textSecondary, textAlign: "center" }}>{label}</span>}
    </div>
  );
}

function GlowCard({ children, style = {}, glow = "green", onClick, hoverable = false }) {
  const [hovered, setHovered] = useState(false);
  const glowColors = { green: "#00ff8730", blue: "#00d4ff30", purple: "#a855f730", pink: "#f472b630" };
  return (
    <div onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered && hoverable ? COLORS.bgCardHover : COLORS.bgCard,
        border: `1px solid ${hovered ? COLORS.borderHover : COLORS.border}`,
        borderRadius: 16,
        padding: "20px 22px",
        transition: "all 0.25s ease",
        boxShadow: hovered && hoverable ? `0 0 30px ${glowColors[glow]}` : "none",
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}>
      {children}
    </div>
  );
}

function StatCard({ label, value, unit, icon, color = COLORS.neonGreen, sub }) {
  return (
    <GlowCard glow={color === COLORS.neonGreen ? "green" : color === COLORS.neonBlue ? "blue" : "purple"} hoverable>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ margin: 0, fontSize: 12, color: COLORS.textSecondary, letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</p>
          <p style={{ margin: "8px 0 0", fontSize: 28, fontWeight: 800, color: COLORS.textPrimary, letterSpacing: "-0.03em" }}>
            <AnimatedNumber value={value} /> <span style={{ fontSize: 14, color: COLORS.textSecondary, fontWeight: 400 }}>{unit}</span>
          </p>
          {sub && <p style={{ margin: "4px 0 0", fontSize: 12, color }}>{sub}</p>}
        </div>
        <span style={{ fontSize: 28, filter: "drop-shadow(0 0 8px currentColor)" }}>{icon}</span>
      </div>
    </GlowCard>
  );
}

// ─── PAGES ────────────────────────────────────────────────────────────────────

function Dashboard() {
  const todayCalBurned = 1240;
  const todayCalConsumed = 1740;
  const waterIntake = 6;
  const steps = 8432;
  const heartRate = 72;
  const sleep = 7.2;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Greeting */}
      <div style={{ padding: "24px 0 0" }}>
        <p style={{ margin: 0, fontSize: 13, color: COLORS.neonGreen, letterSpacing: "0.12em", textTransform: "uppercase" }}>Friday, May 15</p>
        <h1 style={{ margin: "6px 0 0", fontSize: 32, fontWeight: 800, color: COLORS.textPrimary, letterSpacing: "-0.03em" }}>
          Good morning, Alex 👋
        </h1>
        <p style={{ margin: "8px 0 0", fontSize: 15, color: COLORS.textSecondary }}>
          You're on a <span style={{ color: COLORS.neonGreen, fontWeight: 700 }}>7-day streak</span>. Keep it up!
        </p>
      </div>

      {/* Stat Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        <StatCard label="Calories Burned" value={todayCalBurned} unit="kcal" icon="🔥" color={COLORS.neonGreen} sub="↑ 12% vs avg" />
        <StatCard label="Steps Today" value={steps} unit="steps" icon="👟" color={COLORS.neonBlue} sub="84% of goal" />
        <StatCard label="Heart Rate" value={heartRate} unit="bpm" icon="❤️" color={COLORS.neonPurple} sub="Resting — Normal" />
      </div>

      {/* Middle Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* Daily Goals Rings */}
        <GlowCard>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Daily Progress</p>
          <div style={{ display: "flex", justifyContent: "space-around", paddingBottom: 8 }}>
            <RingProgress value={todayCalConsumed} max={2200} size={88} color={COLORS.neonGreen} label="Calories" sublabel="1740/2200" />
            <RingProgress value={waterIntake} max={8} size={88} color={COLORS.neonBlue} label="Water" />
            <RingProgress value={sleep} max={8} size={88} color={COLORS.neonPurple} label="Sleep" />
            <RingProgress value={steps} max={10000} size={88} color={COLORS.neonPink} label="Steps" />
          </div>
        </GlowCard>

        {/* Weekly Calories Chart */}
        <GlowCard>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Weekly Calories</p>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={weeklyCalories} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="cGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.neonGreen} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.neonGreen} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="cBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.neonBlue} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.neonBlue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
              <XAxis dataKey="day" tick={{ fill: COLORS.textSecondary, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: COLORS.textSecondary, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#16161f", border: "1px solid #2a2a3e", borderRadius: 10, color: COLORS.textPrimary }} />
              <Area type="monotone" dataKey="consumed" stroke={COLORS.neonGreen} fill="url(#cGreen)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="burned" stroke={COLORS.neonBlue} fill="url(#cBlue)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            {[["Consumed", COLORS.neonGreen], ["Burned", COLORS.neonBlue]].map(([l, c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: COLORS.textSecondary }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c }} /> {l}
              </span>
            ))}
          </div>
        </GlowCard>
      </div>

      {/* Bottom Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
        {/* Today's Meals */}
        <GlowCard style={{ gridColumn: "span 2" }}>
          <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Today's Meals</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {meals.map(m => (
              <div key={m.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#0a0a0f", borderRadius: 10, border: "1px solid #1e1e2e" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 20 }}>{m.type === "breakfast" ? "🌅" : m.type === "lunch" ? "☀️" : m.type === "snack" ? "🍎" : "🌙"}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: COLORS.textPrimary }}>{m.name}</p>
                    <p style={{ margin: 0, fontSize: 11, color: COLORS.textSecondary }}>{m.time} · P:{m.protein}g C:{m.carbs}g F:{m.fat}g</p>
                  </div>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.neonGreen }}>{m.calories} kcal</span>
              </div>
            ))}
          </div>
        </GlowCard>

        {/* BMI Card */}
        <GlowCard>
          <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Body Stats</p>
          {[
            { label: "BMI", value: "22.4", status: "Healthy", color: COLORS.neonGreen },
            { label: "Weight", value: "81.0 kg", status: "↓ 0.5 this week", color: COLORS.neonBlue },
            { label: "Body Fat", value: "18.2%", status: "Athletic", color: COLORS.neonPurple },
            { label: "Muscle", value: "42.1 kg", status: "↑ 0.3 this week", color: COLORS.neonPink },
          ].map(s => (
            <div key={s.label} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{s.label}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.textPrimary }}>{s.value}</span>
              </div>
              <p style={{ margin: 0, fontSize: 10, color: s.color }}>{s.status}</p>
            </div>
          ))}
        </GlowCard>
      </div>

      {/* Achievements */}
      <GlowCard>
        <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Achievements</p>
        <div style={{ display: "flex", gap: 14 }}>
          {achievements.map(a => (
            <div key={a.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flex: 1 }}>
              <div style={{
                width: 52, height: 52, borderRadius: 14,
                background: a.unlocked ? "linear-gradient(135deg, #00ff8720, #00d4ff20)" : "#0a0a0f",
                border: `1px solid ${a.unlocked ? COLORS.neonGreen : "#1e1e2e"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, filter: a.unlocked ? "none" : "grayscale(1) opacity(0.4)",
                boxShadow: a.unlocked ? `0 0 16px #00ff8730` : "none",
              }}>{a.icon}</div>
              <span style={{ fontSize: 10, color: a.unlocked ? COLORS.textPrimary : COLORS.textMuted, textAlign: "center", lineHeight: 1.3 }}>{a.label}</span>
            </div>
          ))}
        </div>
      </GlowCard>
    </div>
  );
}

function Diet() {
  const [searchTerm, setSearchTerm] = useState("");
  const totalCal = meals.reduce((s, m) => s + m.calories, 0);

  const suggestions = [
    { name: "Greek Yogurt", cal: 130, p: 17, c: 9, f: 4 },
    { name: "Brown Rice", cal: 215, p: 5, c: 45, f: 2 },
    { name: "Avocado", cal: 240, p: 3, c: 12, f: 22 },
    { name: "Almonds", cal: 164, p: 6, c: 6, f: 14 },
    { name: "Eggs (2)", cal: 148, p: 12, c: 1, f: 10 },
    { name: "Sweet Potato", cal: 180, p: 4, c: 41, f: 0 },
  ];

  const filtered = suggestions.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: COLORS.textPrimary }}>Diet Monitoring</h2>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {[
          { label: "Total Calories", val: totalCal, unit: "/ 2200 kcal", color: COLORS.neonGreen },
          { label: "Protein", val: "135g", unit: "/ 180g", color: COLORS.neonBlue },
          { label: "Carbs", val: "207g", unit: "/ 280g", color: COLORS.neonPurple },
          { label: "Fat", val: "52g", unit: "/ 75g", color: COLORS.neonPink },
        ].map(s => (
          <GlowCard key={s.label} hoverable>
            <p style={{ margin: 0, fontSize: 11, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</p>
            <p style={{ margin: "6px 0 0", fontSize: 22, fontWeight: 800, color: s.color }}>{s.val}</p>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: COLORS.textMuted }}>{s.unit}</p>
            <div style={{ marginTop: 10, height: 4, background: "#1e1e2e", borderRadius: 4 }}>
              <div style={{ height: "100%", borderRadius: 4, background: s.color, width: `${pct(typeof s.val === "number" ? s.val : parseInt(s.val), parseInt(s.unit))}%`, maxWidth: "100%", transition: "width 1s ease" }} />
            </div>
          </GlowCard>
        ))}
      </div>

      {/* Macros Chart */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <GlowCard>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Macro Breakdown</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {macros.map(m => (
              <div key={m.name}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: COLORS.textPrimary, fontWeight: 600 }}>{m.name}</span>
                  <span style={{ fontSize: 12, color: COLORS.textSecondary }}>{m.value}g / {m.goal}g</span>
                </div>
                <div style={{ height: 6, background: "#1e1e2e", borderRadius: 6 }}>
                  <div style={{ height: "100%", borderRadius: 6, background: m.color, width: `${pct(m.value, m.goal)}%`, transition: "width 1.2s ease" }} />
                </div>
              </div>
            ))}
          </div>
        </GlowCard>

        <GlowCard>
          <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Calorie Distribution</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={macros} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                {macros.map((m, i) => <Cell key={i} fill={m.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#16161f", border: "1px solid #2a2a3e", borderRadius: 10, color: COLORS.textPrimary }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginTop: 4 }}>
            {macros.map(m => (
              <span key={m.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: COLORS.textSecondary }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: m.color }} /> {m.name}
              </span>
            ))}
          </div>
        </GlowCard>
      </div>

      {/* Food Search */}
      <GlowCard>
        <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Food Database</p>
        <input
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Search foods..."
          style={{
            width: "100%", padding: "10px 14px", background: "#0a0a0f",
            border: "1px solid #2a2a3e", borderRadius: 10, color: COLORS.textPrimary,
            fontSize: 14, marginBottom: 14, boxSizing: "border-box", outline: "none",
          }}
        />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {filtered.map(f => (
            <div key={f.name} style={{
              padding: "12px 14px", background: "#0a0a0f", borderRadius: 10,
              border: "1px solid #1e1e2e", cursor: "pointer",
              transition: "border-color 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = COLORS.neonGreen}
              onMouseLeave={e => e.currentTarget.style.borderColor = "#1e1e2e"}
            >
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: COLORS.textPrimary }}>{f.name}</p>
              <p style={{ margin: "4px 0 0", fontSize: 11, color: COLORS.neonGreen, fontWeight: 700 }}>{f.cal} kcal</p>
              <p style={{ margin: "2px 0 0", fontSize: 10, color: COLORS.textMuted }}>P:{f.p}g · C:{f.c}g · F:{f.f}g</p>
            </div>
          ))}
        </div>
      </GlowCard>
    </div>
  );
}

function Workouts() {
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);
  const [exerciseList, setExerciseList] = useState(exercises);

  useEffect(() => {
    if (running) timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    else clearInterval(timerRef.current);
    return () => clearInterval(timerRef.current);
  }, [running]);

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const toggleDone = id => setExerciseList(l => l.map(e => e.id === id ? { ...e, done: !e.done } : e));

  const doneCount = exerciseList.filter(e => e.done).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: COLORS.textPrimary }}>Workout Tracker</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* Timer */}
        <GlowCard glow="green">
          <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Workout Timer</p>
          <div style={{ textAlign: "center", padding: "16px 0" }}>
            <div style={{
              fontSize: 56, fontWeight: 900, color: running ? COLORS.neonGreen : COLORS.textPrimary,
              fontVariantNumeric: "tabular-nums", letterSpacing: "0.04em",
              textShadow: running ? `0 0 30px ${COLORS.neonGreen}` : "none",
              transition: "all 0.3s",
            }}>{fmt(timer)}</div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 20 }}>
              <button onClick={() => setRunning(!running)} style={{
                padding: "10px 28px", borderRadius: 10, border: "none", cursor: "pointer",
                background: running ? "#ff4444" : COLORS.neonGreen,
                color: running ? "#fff" : "#000", fontWeight: 700, fontSize: 14,
                boxShadow: running ? "0 0 20px #ff444440" : `0 0 20px ${COLORS.neonGreen}40`,
                transition: "all 0.2s",
              }}>{running ? "⏸ Pause" : "▶ Start"}</button>
              <button onClick={() => { setTimer(0); setRunning(false); }} style={{
                padding: "10px 20px", borderRadius: 10, border: "1px solid #2a2a3e", cursor: "pointer",
                background: "transparent", color: COLORS.textSecondary, fontWeight: 700, fontSize: 14,
              }}>Reset</button>
            </div>
          </div>
          <div style={{ marginTop: 16, display: "flex", justifyContent: "space-around" }}>
            {[["Cal Burned", "~" + Math.round(timer * 0.12), "kcal"], ["Intensity", "Medium", ""], ["Heart Rate", "128", "bpm"]].map(([l, v, u]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: 11, color: COLORS.textSecondary }}>{l}</p>
                <p style={{ margin: "4px 0 0", fontSize: 16, fontWeight: 700, color: COLORS.textPrimary }}>{v} <span style={{ fontSize: 11, color: COLORS.textMuted }}>{u}</span></p>
              </div>
            ))}
          </div>
        </GlowCard>

        {/* Progress */}
        <GlowCard>
          <p style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Today's Progress</p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28, padding: "16px 0" }}>
            <RingProgress value={doneCount} max={exerciseList.length} size={100} stroke={10} color={COLORS.neonGreen} label="Exercises Done" />
            <div>
              <p style={{ margin: 0, fontSize: 36, fontWeight: 900, color: COLORS.textPrimary }}>{doneCount}/{exerciseList.length}</p>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: COLORS.textSecondary }}>Exercises completed</p>
              <p style={{ margin: "12px 0 0", fontSize: 12, color: COLORS.neonGreen }}>
                {doneCount === exerciseList.length ? "🎉 Workout complete!" : `${exerciseList.length - doneCount} remaining`}
              </p>
            </div>
          </div>
        </GlowCard>
      </div>

      {/* Exercise List */}
      <GlowCard>
        <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Today's Exercises — Upper/Lower Split</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {exerciseList.map(ex => (
            <div key={ex.id} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "14px 16px", background: "#0a0a0f", borderRadius: 12,
              border: `1px solid ${ex.done ? COLORS.neonGreen + "40" : "#1e1e2e"}`,
              opacity: ex.done ? 0.8 : 1, transition: "all 0.25s",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <button onClick={() => toggleDone(ex.id)} style={{
                  width: 28, height: 28, borderRadius: 8, border: `2px solid ${ex.done ? COLORS.neonGreen : "#2a2a3e"}`,
                  background: ex.done ? COLORS.neonGreen : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  {ex.done && <span style={{ color: "#000", fontWeight: 900, fontSize: 14 }}>✓</span>}
                </button>
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: ex.done ? COLORS.textSecondary : COLORS.textPrimary, textDecoration: ex.done ? "line-through" : "none" }}>{ex.name}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: COLORS.textMuted }}>{ex.muscles}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 20 }}>
                {[["Sets", ex.sets], ["Reps", ex.reps], ["Weight", ex.weight]].map(([l, v]) => (
                  <div key={l} style={{ textAlign: "center" }}>
                    <p style={{ margin: 0, fontSize: 11, color: COLORS.textMuted }}>{l}</p>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: COLORS.textPrimary }}>{v}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </GlowCard>

      {/* History */}
      <GlowCard>
        <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Weekly Workout History</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={workoutHistory} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
            <XAxis dataKey="week" tick={{ fill: COLORS.textSecondary, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: COLORS.textSecondary, fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#16161f", border: "1px solid #2a2a3e", borderRadius: 10, color: COLORS.textPrimary }} />
            <Bar dataKey="strength" fill={COLORS.neonGreen} radius={[4, 4, 0, 0]} />
            <Bar dataKey="cardio" fill={COLORS.neonBlue} radius={[4, 4, 0, 0]} />
            <Bar dataKey="yoga" fill={COLORS.neonPurple} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
          {[["Strength", COLORS.neonGreen], ["Cardio", COLORS.neonBlue], ["Yoga", COLORS.neonPurple]].map(([l, c]) => (
            <span key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: COLORS.textSecondary }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: c }} /> {l}
            </span>
          ))}
        </div>
      </GlowCard>
    </div>
  );
}

function Analytics() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: COLORS.textPrimary }}>Analytics & Insights</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {[
          { label: "Total Workouts", val: "47", trend: "+8 this month", c: COLORS.neonGreen },
          { label: "Avg Calories/Day", val: "1,942", trend: "↓ 58 vs last month", c: COLORS.neonBlue },
          { label: "Weight Lost", val: "7.0 kg", trend: "Since Jan 2025", c: COLORS.neonPurple },
          { label: "Active Days", val: "89%", trend: "26 of 29 days", c: COLORS.neonPink },
        ].map(s => (
          <GlowCard key={s.label} hoverable>
            <p style={{ margin: 0, fontSize: 11, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</p>
            <p style={{ margin: "8px 0 2px", fontSize: 24, fontWeight: 900, color: s.c }}>{s.val}</p>
            <p style={{ margin: 0, fontSize: 11, color: COLORS.textMuted }}>{s.trend}</p>
          </GlowCard>
        ))}
      </div>

      {/* Weight Chart */}
      <GlowCard>
        <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Weight Progress — 2025</p>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={weightProgress} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS.neonPurple} stopOpacity={0.4} />
                <stop offset="95%" stopColor={COLORS.neonPurple} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
            <XAxis dataKey="month" tick={{ fill: COLORS.textSecondary, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: COLORS.textSecondary, fontSize: 10 }} domain={[78, 90]} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#16161f", border: "1px solid #2a2a3e", borderRadius: 10, color: COLORS.textPrimary }}
              formatter={(v) => [`${v} kg`, "Weight"]} />
            <Area type="monotone" dataKey="weight" stroke={COLORS.neonPurple} fill="url(#wGrad)" strokeWidth={2.5}
              dot={{ fill: COLORS.neonPurple, strokeWidth: 0, r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </GlowCard>

      {/* Fitness Score */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <GlowCard>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>Fitness Score Breakdown</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { label: "Cardiovascular", val: 78, color: COLORS.neonGreen },
              { label: "Strength", val: 85, color: COLORS.neonBlue },
              { label: "Flexibility", val: 62, color: COLORS.neonPurple },
              { label: "Endurance", val: 71, color: COLORS.neonPink },
              { label: "Recovery", val: 82, color: "#fbbf24" },
            ].map(m => (
              <div key={m.label}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 13, color: COLORS.textPrimary }}>{m.label}</span>
                  <span style={{ fontSize: 12, color: m.color, fontWeight: 700 }}>{m.val}/100</span>
                </div>
                <div style={{ height: 5, background: "#1e1e2e", borderRadius: 5 }}>
                  <div style={{ height: "100%", borderRadius: 5, background: m.color, width: `${m.val}%`, boxShadow: `0 0 8px ${m.color}80` }} />
                </div>
              </div>
            ))}
          </div>
        </GlowCard>

        <GlowCard>
          <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>AI Weekly Insights</p>
          {[
            { icon: "💡", text: "Your protein intake is 25% below target. Consider adding a post-workout shake.", color: COLORS.neonBlue },
            { icon: "🔥", text: "You burned 12% more calories this week vs last. Great progress!", color: COLORS.neonGreen },
            { icon: "💤", text: "Sleep quality dropped on workout days. Try a 20-min wind-down routine.", color: COLORS.neonPurple },
            { icon: "⚡", text: "Your strength is improving — recommend progressive overload on squat.", color: COLORS.neonPink },
          ].map((ins, i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: i < 3 ? "1px solid #1e1e2e" : "none" }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>{ins.icon}</span>
              <p style={{ margin: 0, fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.6 }}>{ins.text}</p>
            </div>
          ))}
        </GlowCard>
      </div>
    </div>
  );
}

function Goals() {
  const goals = [
    { id: 1, title: "Lose 5kg", current: 3.5, target: 5, unit: "kg lost", color: COLORS.neonGreen, deadline: "Jul 1" },
    { id: 2, title: "Run 5km", current: 3.8, target: 5, unit: "km", color: COLORS.neonBlue, deadline: "Jun 15" },
    { id: 3, title: "Bench 100kg", current: 80, target: 100, unit: "kg", color: COLORS.neonPurple, deadline: "Aug 1" },
    { id: 4, title: "10k Steps/day", current: 8432, target: 10000, unit: "steps", color: COLORS.neonPink, deadline: "Ongoing" },
    { id: 5, title: "30-Day Streak", current: 7, target: 30, unit: "days", color: "#fbbf24", deadline: "Jun 14" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: COLORS.textPrimary }}>Goals & Progress</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {goals.map(g => {
          const p = pct(g.current, g.target);
          return (
            <GlowCard key={g.id} hoverable glow={g.color === COLORS.neonGreen ? "green" : g.color === COLORS.neonBlue ? "blue" : "purple"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div>
                  <p style={{ margin: 0, fontSize: 17, fontWeight: 800, color: COLORS.textPrimary }}>{g.title}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: COLORS.textMuted }}>Target: {g.target} {g.unit} · Deadline: {g.deadline}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: 0, fontSize: 26, fontWeight: 900, color: g.color }}>{p}%</p>
                  <p style={{ margin: 0, fontSize: 11, color: COLORS.textMuted }}>complete</p>
                </div>
              </div>
              <div style={{ height: 8, background: "#0a0a0f", borderRadius: 8, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: 8, width: `${p}%`,
                  background: `linear-gradient(90deg, ${g.color}99, ${g.color})`,
                  boxShadow: `0 0 12px ${g.color}60`,
                  transition: "width 1.5s cubic-bezier(0.23,1,0.32,1)",
                }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ fontSize: 11, color: COLORS.textMuted }}>Current: {g.current.toLocaleString()} {g.unit}</span>
                <span style={{ fontSize: 11, color: g.color }}>{(g.target - g.current).toLocaleString()} {g.unit} to go</span>
              </div>
            </GlowCard>
          );
        })}
      </div>

      {/* Streaks */}
      <GlowCard>
        <p style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 700, color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>This Week's Activity</p>
        <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
            <div key={d} style={{ textAlign: "center", flex: 1 }}>
              <div style={{
                width: "100%", aspectRatio: "1", borderRadius: 10,
                background: i < 5 ? `linear-gradient(135deg, ${COLORS.neonGreen}30, ${COLORS.neonBlue}30)` : "#0a0a0f",
                border: `1px solid ${i < 5 ? COLORS.neonGreen + "60" : "#1e1e2e"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, marginBottom: 6,
                boxShadow: i < 5 ? `0 0 12px ${COLORS.neonGreen}20` : "none",
              }}>
                {i < 5 ? "✓" : i === 5 ? "📅" : ""}
              </div>
              <p style={{ margin: 0, fontSize: 10, color: i < 5 ? COLORS.neonGreen : COLORS.textMuted }}>{d}</p>
            </div>
          ))}
        </div>
      </GlowCard>
    </div>
  );
}

function AIChat() {
  const [messages, setMessages] = useState(aiMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", text: input };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are APEX, an elite AI fitness & nutrition coach inside a premium health app. The user's profile: Alex, 28 years old, 81kg, 178cm, BMI 22.4. Goal: lose 5kg and improve athletic performance. Current streak: 7 days. You give concise, motivating, science-backed advice on workouts, diet, recovery, and health metrics. Use emojis sparingly. Be friendly but professional.`,
          messages: [...messages, userMsg].map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text })),
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "I couldn't process that. Try again!";
      setMessages(m => [...m, { role: "ai", text: reply }]);
    } catch {
      setMessages(m => [...m, { role: "ai", text: "Connection issue. Please try again." }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0, height: "100%" }}>
      <div style={{ padding: "0 0 16px" }}>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: COLORS.textPrimary }}>AI Fitness Coach</h2>
        <p style={{ margin: "6px 0 0", fontSize: 13, color: COLORS.textSecondary }}>Powered by Claude · Personalized to your profile</p>
      </div>

      {/* Quick prompts */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {["Create a meal plan", "Best exercises for abs", "How to improve sleep?", "Analyze my macros"].map(p => (
          <button key={p} onClick={() => setInput(p)} style={{
            padding: "6px 14px", borderRadius: 20, border: "1px solid #2a2a3e",
            background: "#0a0a0f", color: COLORS.textSecondary, cursor: "pointer",
            fontSize: 12, transition: "all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = COLORS.neonGreen; e.currentTarget.style.color = COLORS.neonGreen; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#2a2a3e"; e.currentTarget.style.color = COLORS.textSecondary; }}
          >{p}</button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14, padding: "4px 0", minHeight: 320, maxHeight: 420 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", gap: 12 }}>
            {m.role === "ai" && (
              <div style={{
                width: 36, height: 36, borderRadius: 10, flexShrink: 0, marginTop: 4,
                background: "linear-gradient(135deg, #00ff8730, #00d4ff30)",
                border: "1px solid #00ff8750", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
              }}>🤖</div>
            )}
            <div style={{
              maxWidth: "80%", padding: "12px 16px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              background: m.role === "user" ? `linear-gradient(135deg, ${COLORS.neonGreen}20, ${COLORS.neonBlue}20)` : "#16161f",
              border: `1px solid ${m.role === "user" ? COLORS.neonGreen + "40" : "#2a2a3e"}`,
              fontSize: 14, color: COLORS.textPrimary, lineHeight: 1.6,
            }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: "#16161f", border: "1px solid #2a2a3e", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🤖</div>
            <div style={{ padding: "14px 18px", background: "#16161f", border: "1px solid #2a2a3e", borderRadius: "16px 16px 16px 4px", display: "flex", gap: 6, alignItems: "center" }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.neonGreen, animation: "pulse 1.2s ease-in-out infinite", animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask your AI coach anything..."
          style={{
            flex: 1, padding: "12px 16px", background: "#0a0a0f",
            border: "1px solid #2a2a3e", borderRadius: 12, color: COLORS.textPrimary,
            fontSize: 14, outline: "none",
          }}
        />
        <button onClick={send} disabled={loading || !input.trim()} style={{
          padding: "12px 22px", borderRadius: 12, border: "none", cursor: "pointer",
          background: loading || !input.trim() ? "#1e1e2e" : COLORS.neonGreen,
          color: loading || !input.trim() ? COLORS.textMuted : "#000",
          fontWeight: 700, fontSize: 14, transition: "all 0.2s",
          boxShadow: (!loading && input.trim()) ? `0 0 20px ${COLORS.neonGreen}40` : "none",
        }}>Send ↑</button>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function FitnessApp() {
  const [page, setPage] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const renderPage = () => {
    switch (page) {
      case 0: return <Dashboard />;
      case 1: return <Diet />;
      case 2: return <Workouts />;
      case 3: return <Analytics />;
      case 4: return <Goals />;
      case 5: return <AIChat />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{
      display: "flex", minHeight: "100vh", background: COLORS.bg,
      fontFamily: "'DM Sans', 'Inter', system-ui, sans-serif",
      color: COLORS.textPrimary, position: "relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
        ::-webkit-scrollbar-thumb { background: #2a2a3e; border-radius: 4px; }
        @keyframes pulse { 0%,100%{opacity:0.3;transform:scale(0.8)} 50%{opacity:1;transform:scale(1)} }
        @keyframes glow { 0%,100%{box-shadow:0 0 20px #00ff8720} 50%{box-shadow:0 0 40px #00ff8740} }
      `}</style>

      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 220 : 72, flexShrink: 0,
        background: COLORS.bgCard, borderRight: `1px solid ${COLORS.border}`,
        display: "flex", flexDirection: "column", padding: "20px 0",
        transition: "width 0.3s cubic-bezier(0.23,1,0.32,1)",
        position: "sticky", top: 0, height: "100vh",
      }}>
        {/* Logo */}
        <div style={{ padding: "0 16px 24px", display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            background: "linear-gradient(135deg, #00ff87, #00d4ff)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, boxShadow: "0 0 20px #00ff8740",
          }}>⚡</div>
          {sidebarOpen && <span style={{ fontSize: 18, fontWeight: 900, color: COLORS.textPrimary, whiteSpace: "nowrap" }}>APEX<span style={{ color: COLORS.neonGreen }}>FIT</span></span>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0 8px", display: "flex", flexDirection: "column", gap: 4 }}>
          {PAGES.map((p, i) => {
            const active = page === i;
            return (
              <button key={p} onClick={() => setPage(i)} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "11px 12px",
                borderRadius: 10, border: "none", cursor: "pointer",
                background: active ? `linear-gradient(135deg, ${COLORS.neonGreen}20, ${COLORS.neonBlue}15)` : "transparent",
                color: active ? COLORS.neonGreen : COLORS.textSecondary,
                fontWeight: active ? 700 : 500, fontSize: 14, textAlign: "left",
                boxShadow: active ? `inset 0 0 0 1px ${COLORS.neonGreen}30` : "none",
                transition: "all 0.2s", overflow: "hidden", whiteSpace: "nowrap",
              }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{PAGE_ICONS[i]}</span>
                {sidebarOpen && <span>{p}</span>}
              </button>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: "16px", borderTop: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: "linear-gradient(135deg, #a855f760, #f472b660)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, fontWeight: 700, color: COLORS.textPrimary, border: "1px solid #a855f740",
          }}>A</div>
          {sidebarOpen && (
            <div style={{ overflow: "hidden" }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: COLORS.textPrimary }}>Alex Johnson</p>
              <p style={{ margin: 0, fontSize: 11, color: COLORS.neonGreen }}>Pro Member 🔥</p>
            </div>
          )}
        </div>

        {/* Toggle */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
          position: "absolute", top: "50%", right: -12, transform: "translateY(-50%)",
          width: 24, height: 24, borderRadius: "50%", border: `1px solid ${COLORS.border}`,
          background: COLORS.bgCard, cursor: "pointer", color: COLORS.textSecondary,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, zIndex: 10,
        }}>{sidebarOpen ? "◀" : "▶"}</button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 32px 40px", maxWidth: 1100 }}>
        {/* Topbar */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "20px 0", borderBottom: `1px solid ${COLORS.border}`, marginBottom: 4, position: "sticky", top: 0,
          background: COLORS.bg, zIndex: 5,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>{PAGE_ICONS[page]}</span>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: COLORS.textPrimary }}>{PAGES[page]}</h2>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{
              padding: "6px 14px", borderRadius: 20, background: "#00ff8715",
              border: "1px solid #00ff8730", fontSize: 12, color: COLORS.neonGreen, fontWeight: 600,
            }}>🔥 7-Day Streak</div>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: COLORS.bgCard, border: `1px solid ${COLORS.border}`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, cursor: "pointer",
            }}>🔔</div>
          </div>
        </div>

        <div style={{ paddingTop: 8 }}>
          {renderPage()}
        </div>
      </div>
    </div>
  );
}
