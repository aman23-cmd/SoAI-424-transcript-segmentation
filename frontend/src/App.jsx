import axios from "axios";
import { jsPDF } from "jspdf";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  HelpCircle,
  History,
  Layers,
  LogOut,
  Moon,
  PlayCircle,
  Sparkles,
  Sun,
  Video,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000";

function formatSec(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function formatReadableDate(iso) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function extractYouTubeId(input) {
  if (!input) return "";
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) return url.pathname.replace("/", "").split("/")[0];
    const v = url.searchParams.get("v");
    if (v) return v;
  } catch {
    return "";
  }
  return "";
}

function cleanBulletLine(line) {
  return line.replace(/^\s*[-*•]\s*/, "").replace(/\*\*/g, "").trim();
}

function downloadNotesPdf(videoTitle, videoId, segments) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const titleText = videoTitle || `Lecture (${videoId || "Notes"})`;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const wrappedTitle = doc.splitTextToSize(titleText, maxWidth);
  doc.text(wrappedTitle, margin, y);
  y += wrappedTitle.length * 20 + 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(`Skimly Study Notes · Generated on ${new Date().toLocaleDateString("en-IN")}`, margin, y);
  doc.setTextColor(25);
  y += 24;

  segments.forEach((seg, idx) => {
    const header = `Topic ${idx + 1} (${formatSec(seg.start_time)} - ${formatSec(seg.end_time)})`;
    const lines = (seg.notes || "").split("\n").map(cleanBulletLine).filter(Boolean);

    if (y > 740) {
      doc.addPage();
      y = 52;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(header, margin, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    lines.forEach((bullet) => {
      const wrapped = doc.splitTextToSize(`• ${bullet}`, maxWidth - 10);
      if (y + wrapped.length * 14 > 770) {
        doc.addPage();
        y = 52;
      }
      doc.text(wrapped, margin + 8, y);
      y += wrapped.length * 14 + 4;
    });

    y += 12;
  });

  const safeName =
    titleText
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "lecture-notes";
  doc.save(`${safeName}-notes.pdf`);
}

function WelcomePage({ user, onQuickStart, isLight, onToggleTheme }) {
  const [heroUrl, setHeroUrl] = useState("");
  const navigate = useNavigate();

  function handleGetStarted(e) {
    e.preventDefault();
    onQuickStart(heroUrl.trim());
    navigate(user ? "/studio" : "/auth");
  }

  const bg = isLight
    ? "linear-gradient(180deg, #f5f7ff 0%, #eef2ff 100%)"
    : "radial-gradient(circle at top left, rgba(79,70,229,0.22), transparent 45%), #090d1a";
  const cardBg = isLight ? "#ffffff" : "#11172a";
  const textMain = isLight ? "#0f172a" : "#f8fafc";
  const textSub = isLight ? "#475569" : "#94a3b8";
  const borderCol = isLight ? "#e2e8f0" : "rgba(148, 163, 184, 0.16)";

  return (
    <div style={{ minHeight: "100vh", background: bg, color: textMain }}>
      <nav
        className="skimly-container"
        style={{
          padding: "18px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Link
          to="/"
          style={{
            textDecoration: "none",
            color: textMain,
            fontWeight: 800,
            fontSize: 20,
            display: "flex",
            alignItems: "center",
            gap: 9,
          }}
        >
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
            }}
          >
            <Layers size={16} />
          </span>
          Skimly
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 14, flexWrap: "wrap" }}>
          <a href="#features" style={{ textDecoration: "none", color: textSub, fontWeight: 500 }}>
            Features
          </a>
          <a href="#how-it-works" style={{ textDecoration: "none", color: textSub, fontWeight: 500 }}>
            How it works
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            title="Switch theme"
            style={{
              background: cardBg,
              border: `1px solid ${borderCol}`,
              borderRadius: 10,
              padding: "7px 10px",
              color: textMain,
              cursor: "pointer",
            }}
          >
            {isLight ? <Moon size={15} /> : <Sun size={15} />}
          </button>
          <Link
            to={user ? "/studio" : "/auth"}
            style={{
              textDecoration: "none",
              background: "linear-gradient(135deg, #4f46e5, #6366f1)",
              color: "#fff",
              padding: "9px 18px",
              borderRadius: 999,
              fontWeight: 600,
              fontSize: 13.5,
              boxShadow: "0 8px 20px rgba(79, 70, 229, 0.3)",
            }}
          >
            {user ? "Open dashboard" : "Sign up / Login"}
          </Link>
        </div>
      </nav>

      <section className="skimly-container" style={{ padding: "28px 24px 60px" }}>
        <div className="skimly-hero-grid">
          <div>
            <span
              style={{
                display: "inline-block",
                fontSize: 12,
                fontWeight: 700,
                padding: "5px 12px",
                borderRadius: 999,
                background: isLight ? "#e0e7ff" : "rgba(99, 102, 241, 0.18)",
                color: isLight ? "#3730a3" : "#a5b4fc",
                marginBottom: 14,
              }}
            >
              AI Lecture Companion · Web, Mobile &amp; Large Screen Ready
            </span>

            <h1
              style={{
                fontSize: "clamp(34px, 4.4vw, 54px)",
                lineHeight: 1.07,
                margin: "0 0 16px",
                fontWeight: 800,
                letterSpacing: "-0.03em",
              }}
            >
              Turn any lecture into notes and quizzes.
            </h1>

            <p style={{ fontSize: 16, lineHeight: 1.65, color: textSub, margin: "0 0 26px", maxWidth: 540 }}>
              Paste a YouTube lecture link. Skimly detects topic shifts automatically, builds clean downloadable PDF notes, and generates active-recall quizzes tailored to your level.
            </p>

            <form
              onSubmit={handleGetStarted}
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                maxWidth: 510,
                background: cardBg,
                padding: 7,
                borderRadius: 14,
                border: `1px solid ${borderCol}`,
                boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
              }}
            >
              <input
                type="text"
                placeholder="Paste a YouTube lecture link..."
                value={heroUrl}
                onChange={(e) => setHeroUrl(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: 200,
                  border: "none",
                  background: "transparent",
                  color: textMain,
                  padding: "10px 12px",
                  fontSize: 14,
                  outline: "none",
                }}
              />
              <button
                type="submit"
                style={{
                  background: "linear-gradient(135deg, #4f46e5, #6366f1)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  padding: "11px 18px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                Get started <ArrowRight size={15} />
              </button>
            </form>
          </div>

          <div
            style={{
              background: cardBg,
              border: `1px solid ${borderCol}`,
              borderRadius: 22,
              padding: 24,
              boxShadow: "0 18px 40px rgba(15, 23, 42, 0.14)",
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: "#6366f1", letterSpacing: "0.05em", marginBottom: 14 }}>
              INTERACTIVE STUDY WORKSPACE
            </div>
            <div
              style={{
                background: isLight ? "#eef2ff" : "rgba(79, 70, 229, 0.14)",
                border: `1px solid ${isLight ? "#c7d2fe" : "rgba(129, 140, 248, 0.25)"}`,
                borderRadius: 14,
                padding: 16,
                marginBottom: 12,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>Topic Segments + Timestamp Jump</div>
              <div style={{ fontSize: 13, color: textSub, marginTop: 4 }}>
                Click any segment timestamp to jump straight to that concept inside the lecture.
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ background: isLight ? "#f8fafc" : "#0b1020", border: `1px solid ${borderCol}`, borderRadius: 13, padding: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>PDF Study Notes</div>
                <div style={{ fontSize: 12.5, color: textSub, marginTop: 4 }}>
                  Clean topic summaries ready to export as PDF.
                </div>
              </div>
              <div style={{ background: isLight ? "#f8fafc" : "#0b1020", border: `1px solid ${borderCol}`, borderRadius: 13, padding: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>Personal Library</div>
                <div style={{ fontSize: 12.5, color: textSub, marginTop: 4 }}>
                  Every video saved by title under your account.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="skimly-container" style={{ padding: "0 24px 64px" }}>
        <h2 style={{ fontSize: 28, margin: "0 0 20px", fontWeight: 800 }}>What you get</h2>
        <div className="skimly-cards-3">
          {[
            ["Topic-based segments", "The video is split where the topic actually changes, with clickable timestamps."],
            ["Downloadable PDF notes", "Clear bullet points per topic—read online or download a formatted PDF anytime."],
            ["Adaptive quiz questions", "Choose easy, medium, hard, or mixed MCQs with instant score tracking."],
            ["Relevance score", "See cosine similarity between original transcript segments and generated notes."],
            ["Personal named history", "All your processed lectures are saved with their full video titles under your login."],
            ["Responsive anywhere", "Designed to adapt smoothly across phones, laptops, tablets, and large TV displays."],
          ].map(([title, desc]) => (
            <div
              key={title}
              className="skimly-card-hover"
              style={{ background: cardBg, border: `1px solid ${borderCol}`, borderRadius: 16, padding: 20 }}
            >
              <div style={{ fontWeight: 700, fontSize: 15.5, marginBottom: 6 }}>{title}</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.55, color: textSub }}>{desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="skimly-container" style={{ padding: "0 24px 72px" }}>
        <h2 style={{ fontSize: 28, margin: "0 0 20px", fontWeight: 800 }}>How it works</h2>
        <div className="skimly-cards-3">
          {[
            ["1", "Create an account & paste link", "Sign up or log in, then paste any captioned YouTube lecture link."],
            ["2", "Customize study settings", "Choose quiz difficulty, topic count, and questions per segment."],
            ["3", "Revise, download & quiz", "Jump across timestamps, download PDF notes, and check your quiz score."],
          ].map(([num, title, desc]) => (
            <div
              key={num}
              className="skimly-card-hover"
              style={{ background: cardBg, border: `1px solid ${borderCol}`, borderRadius: 16, padding: 20 }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 999,
                  background: "linear-gradient(135deg, #4f46e5, #6366f1)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 13.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                }}
              >
                {num}
              </div>
              <div style={{ fontWeight: 700, fontSize: 15.5, marginBottom: 6 }}>{title}</div>
              <div style={{ fontSize: 13.5, color: textSub, lineHeight: 1.55 }}>{desc}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/auth/signup" : "/auth/login";
      const body = mode === "signup" ? { name, email, password } : { email, password };
      const res = await axios.post(`${API_BASE}${endpoint}`, body);
      onAuthSuccess(res.data.user);
      navigate("/studio");
    } catch (err) {
      setError(err.response?.data?.detail || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, rgba(79,70,229,0.22), transparent 50%), #090d1a",
        color: "#f8fafc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 430,
          background: "#11172a",
          border: "1px solid rgba(148,163,184,0.18)",
          borderRadius: 20,
          padding: 28,
          boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "#a5b4fc", fontWeight: 700 }}>
          <Layers size={18} /> Skimly
        </div>
        <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 6 }}>
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </div>
        <div style={{ fontSize: 13.5, color: "#94a3b8", marginBottom: 20 }}>
          {mode === "signup"
            ? "New here? Sign up to save your own lecture history and PDF notes."
            : "Log in to open your saved lectures, notes, and quiz scores."}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 18, background: "#090d1a", padding: 5, borderRadius: 11 }}>
          <button
            type="button"
            onClick={() => { setMode("login"); setError(""); }}
            style={{
              padding: "9px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              background: mode === "login" ? "#4f46e5" : "transparent",
              color: "#fff",
            }}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode("signup"); setError(""); }}
            style={{
              padding: "9px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              background: mode === "signup" ? "#4f46e5" : "transparent",
              color: "#fff",
            }}
          >
            Sign up
          </button>
        </div>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid rgba(248,113,113,0.4)", color: "#fecaca", padding: 11, borderRadius: 10, fontSize: 13, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
          {mode === "signup" && (
            <input
              type="text"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ padding: "12px 13px", borderRadius: 10, border: "1px solid #28334e", background: "#090d1a", color: "#fff" }}
            />
          )}
          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: "12px 13px", borderRadius: 10, border: "1px solid #28334e", background: "#090d1a", color: "#fff" }}
          />
          <input
            type="password"
            required
            placeholder="Password (min 4 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: "12px 13px", borderRadius: 10, border: "1px solid #28334e", background: "#090d1a", color: "#fff" }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "12px 14px",
              borderRadius: 10,
              border: "none",
              background: "linear-gradient(135deg, #4f46e5, #6366f1)",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
              marginTop: 4,
            }}
          >
            {loading ? "Please wait..." : mode === "signup" ? "Create Account" : "Login"}
          </button>
        </form>

        <div style={{ marginTop: 18, fontSize: 13, color: "#94a3b8", textAlign: "center" }}>
          <Link to="/" style={{ color: "#a5b4fc", textDecoration: "none" }}>
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

function DashboardShell({ user, onLogout, children }) {
  const navItems = [
    { to: "/studio", label: "New video", icon: Video },
    { to: "/notes", label: "Notes & PDF", icon: BookOpen },
    { to: "/quiz", label: "Quiz", icon: HelpCircle },
    { to: "/history", label: "History", icon: History },
    { to: "/eval", label: "Eval summary", icon: BarChart3 },
  ];

  return (
    <div className="skimly-dash-shell" style={{ background: "#090d1a", color: "#f8fafc" }}>
      <aside
        className="skimly-sidebar"
        style={{
          background: "#0e1426",
          borderRight: "1px solid rgba(148,163,184,0.14)",
          padding: "22px 14px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <div>
          <Link
            to="/"
            style={{
              textDecoration: "none",
              color: "#f8fafc",
              fontWeight: 800,
              fontSize: 19,
              padding: "0 10px 16px",
              display: "flex",
              alignItems: "center",
              gap: 9,
              borderBottom: "1px solid rgba(148,163,184,0.12)",
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Layers size={15} color="#fff" />
            </span>
            Skimly
          </Link>

          <div className="skimly-sidebar-nav" style={{ marginTop: 14 }}>
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                style={({ isActive }) => ({
                  textDecoration: "none",
                  padding: "10px 12px",
                  borderRadius: 10,
                  fontSize: 13.5,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  background: isActive ? "linear-gradient(135deg, rgba(79,70,229,0.34), rgba(99,102,241,0.18))" : "transparent",
                  border: isActive ? "1px solid rgba(129,140,248,0.35)" : "1px solid transparent",
                  color: isActive ? "#c7d2fe" : "#cbd5e1",
                })}
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </div>
        </div>

        <div style={{ borderTop: "1px solid rgba(148,163,184,0.12)", paddingTop: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, padding: "0 8px", color: "#f1f5f9" }}>{user?.name}</div>
          <div style={{ fontSize: 11.5, color: "#64748b", padding: "2px 8px 10px", overflowWrap: "anywhere" }}>{user?.email}</div>
          <button
            type="button"
            onClick={onLogout}
            style={{
              width: "100%",
              padding: "9px 10px",
              borderRadius: 9,
              border: "1px solid #26324d",
              background: "#11172a",
              color: "#fca5a5",
              cursor: "pointer",
              fontSize: 12.5,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main style={{ padding: "26px clamp(16px, 3vw, 36px)", overflowY: "auto" }}>
        <div className="skimly-container">{children}</div>
      </main>
    </div>
  );
}

function StudioPage({ state, setState, headers, onDataReady }) {
  const navigate = useNavigate();
  const videoId = state.data?.video_id || extractYouTubeId(state.videoUrl);
  const segments = state.data?.results || [];

  async function handleGenerate(e) {
    e.preventDefault();
    if (!state.videoUrl.trim()) {
      setState((s) => ({ ...s, error: "Please paste a YouTube video URL." }));
      return;
    }
    setState((s) => ({ ...s, loading: true, error: "", selectedAnswers: {} }));
    try {
      const res = await axios.get(`${API_BASE}/process`, {
        headers,
        params: {
          video_url: state.videoUrl.trim(),
          captions_per_chunk: 5,
          similarity_threshold: state.similarityThreshold,
          max_segments: state.maxSegments,
          difficulty: state.difficulty,
          questions_per_segment: state.questionsPerSegment,
          mode: state.mode,
        },
      });
      await onDataReady(res.data);
    } catch (err) {
      setState((s) => ({
        ...s,
        loading: false,
        error: err.response?.data?.detail || err.message || "Failed to process video.",
      }));
    }
  }

  return (
    <div>
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800 }}>New video</h1>
      <p style={{ margin: "0 0 20px", color: "#94a3b8", fontSize: 14 }}>
        Paste a YouTube lecture link and customize your notes &amp; quiz preferences.
      </p>

      <form
        onSubmit={handleGenerate}
        style={{
          background: "#11172a",
          border: "1px solid rgba(148,163,184,0.16)",
          borderRadius: 18,
          padding: 18,
          marginBottom: 22,
          boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
        }}
      >
        <div className="skimly-studio-form-row" style={{ marginBottom: 16 }}>
          <input
            type="text"
            placeholder="https://www.youtube.com/watch?v=..."
            value={state.videoUrl}
            onChange={(e) => setState((s) => ({ ...s, videoUrl: e.target.value }))}
            style={{
              flex: 1,
              minWidth: 220,
              padding: "12px 14px",
              borderRadius: 11,
              border: "1px solid #28334e",
              background: "#090d1a",
              color: "#fff",
              fontSize: 14,
            }}
          />
          <button
            type="submit"
            disabled={state.loading}
            style={{
              padding: "12px 22px",
              borderRadius: 11,
              border: "none",
              background: state.loading ? "#334155" : "linear-gradient(135deg, #4f46e5, #6366f1)",
              color: "#fff",
              fontWeight: 700,
              cursor: state.loading ? "not-allowed" : "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              boxShadow: state.loading ? "none" : "0 8px 20px rgba(79,70,229,0.35)",
            }}
          >
            <Sparkles size={16} /> {state.loading ? "Generating..." : "Generate"}
          </button>
        </div>

        <div className="skimly-studio-controls" style={{ fontSize: 13, color: "#cbd5e1" }}>
          <label>
            Quiz difficulty
            <select
              value={state.difficulty}
              onChange={(e) => setState((s) => ({ ...s, difficulty: e.target.value }))}
              style={{ width: "100%", marginTop: 6, padding: "9px 10px", borderRadius: 9, border: "1px solid #28334e", background: "#090d1a", color: "#fff" }}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="mixed">Mixed</option>
            </select>
          </label>

          <label>
            Topics to process: <strong style={{ color: "#a5b4fc" }}>{state.maxSegments}</strong>
            <input
              type="range"
              min={1}
              max={12}
              value={state.maxSegments}
              onChange={(e) => setState((s) => ({ ...s, maxSegments: Number(e.target.value) }))}
              style={{ width: "100%", marginTop: 12 }}
            />
          </label>

          <label>
            Questions per topic: <strong style={{ color: "#a5b4fc" }}>{state.questionsPerSegment}</strong>
            <input
              type="range"
              min={1}
              max={5}
              value={state.questionsPerSegment}
              onChange={(e) => setState((s) => ({ ...s, questionsPerSegment: Number(e.target.value) }))}
              style={{ width: "100%", marginTop: 12 }}
            />
          </label>

          <label>
            Segmentation mode
            <select
              value={state.mode}
              onChange={(e) => setState((s) => ({ ...s, mode: e.target.value }))}
              style={{ width: "100%", marginTop: 6, padding: "9px 10px", borderRadius: 9, border: "1px solid #28334e", background: "#090d1a", color: "#fff" }}
            >
              <option value="semantic">Semantic (MiniLM)</option>
              <option value="baseline">Baseline (Fixed)</option>
            </select>
          </label>
        </div>
      </form>

      {state.error && (
        <div style={{ background: "rgba(239,68,68,0.16)", border: "1px solid rgba(248,113,113,0.4)", color: "#fecaca", padding: 12, borderRadius: 10, marginBottom: 16 }}>
          {state.error}
        </div>
      )}

      {videoId && (
        <div className="skimly-studio-grid">
          <div style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 18, padding: 16 }}>
            {state.data?.video_title && (
              <div style={{ fontWeight: 700, fontSize: 15.5, marginBottom: 10, color: "#f1f5f9" }}>
                {state.data.video_title}
              </div>
            )}
            <iframe
              key={`${videoId}-${state.startAtSec}`}
              width="100%"
              height="340"
              src={`https://www.youtube.com/embed/${videoId}?start=${state.startAtSec}&autoplay=1`}
              title="Video player"
              allowFullScreen
              style={{ border: "none", borderRadius: 12 }}
            />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
              <button
                type="button"
                onClick={() => navigate("/notes")}
                style={{ padding: "9px 14px", borderRadius: 9, border: "1px solid #334155", background: "#090d1a", color: "#e2e8f0", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
              >
                Open Notes &amp; PDF →
              </button>
              <button
                type="button"
                onClick={() => navigate("/quiz")}
                style={{ padding: "9px 14px", borderRadius: 9, border: "none", background: "#4f46e5", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
              >
                Practice Quiz →
              </button>
            </div>
          </div>

          <div style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 18, padding: 16, maxHeight: 460, overflowY: "auto" }}>
            <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14.5 }}>
              Topic Segments ({segments.length})
            </div>
            {segments.map((seg, i) => (
              <div key={i} style={{ background: "#090d1a", border: "1px solid #1e293b", borderRadius: 12, padding: 12, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, startAtSec: Math.floor(Number(seg.start_time) || 0) }))}
                    style={{ background: "#2563eb", color: "#fff", border: "none", borderRadius: 7, padding: "4px 9px", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
                  >
                    <Clock size={12} /> {formatSec(seg.start_time)} – {formatSec(seg.end_time)}
                  </button>
                  {seg.relevance_score != null && (
                    <span style={{ fontSize: 11.5, color: "#34d399", fontWeight: 600 }}>
                      Relevance: {seg.relevance_score}
                    </span>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#cbd5e1", lineHeight: 1.5 }}>{seg.transcript_text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NotesPage({ state, setState }) {
  const navigate = useNavigate();
  const segments = state.data?.results || [];
  const title = state.data?.video_title || state.data?.video_id || "Study notes";

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800 }}>Study notes</h1>
          <p style={{ margin: 0, color: "#94a3b8", fontSize: 14 }}>{title}</p>
        </div>

        {segments.length > 0 && (
          <button
            type="button"
            onClick={() => downloadNotesPdf(state.data?.video_title, state.data?.video_id, segments)}
            style={{
              padding: "10px 16px",
              borderRadius: 11,
              border: "none",
              background: "linear-gradient(135deg, #4f46e5, #6366f1)",
              color: "#fff",
              fontWeight: 700,
              fontSize: 13.5,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              boxShadow: "0 8px 20px rgba(79,70,229,0.35)",
            }}
          >
            <Download size={16} /> Download PDF
          </button>
        )}
      </div>

      {segments.length === 0 ? (
        <div style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 22, color: "#94a3b8" }}>
          No notes loaded yet. Process a video on{" "}
          <Link to="/studio" style={{ color: "#a5b4fc" }}>
            New video
          </Link>{" "}
          or open one from{" "}
          <Link to="/history" style={{ color: "#a5b4fc" }}>
            History
          </Link>
          .
        </div>
      ) : (
        segments.map((seg, idx) => {
          const lines = (seg.notes || "").split("\n").map(cleanBulletLine).filter(Boolean);
          return (
            <div key={idx} style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 18, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                <strong style={{ color: "#93c5fd", fontSize: 14.5 }}>
                  Topic {idx + 1} · {formatSec(seg.start_time)} – {formatSec(seg.end_time)}
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    setState((s) => ({ ...s, startAtSec: Math.floor(Number(seg.start_time) || 0) }));
                    navigate("/studio");
                  }}
                  style={{ background: "#090d1a", color: "#93c5fd", border: "1px solid #334155", borderRadius: 8, padding: "5px 11px", fontSize: 12, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5 }}
                >
                  <PlayCircle size={13} /> Watch segment
                </button>
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, color: "#e2e8f0", fontSize: 14, lineHeight: 1.65 }}>
                {lines.map((line, lIdx) => <li key={lIdx} style={{ marginBottom: 4 }}>{line}</li>)}
              </ul>
            </div>
          );
        })
      )}
    </div>
  );
}

function QuizPage({ state, setState }) {
  const segments = state.data?.results || [];
  const totalQ = segments.reduce((acc, s) => acc + (s.questions || []).filter((q) => !q.error).length, 0);
  const answered = Object.keys(state.selectedAnswers).length;
  const score = segments.reduce((acc, seg, sIdx) => (
    acc + (seg.questions || []).reduce((qAcc, q, qIdx) => (
      !q.error && state.selectedAnswers[`${sIdx}-${qIdx}`] === q.correct_answer ? qAcc + 1 : qAcc
    ), 0)
  ), 0);

  return (
    <div>
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800 }}>Quiz practice</h1>
      <p style={{ margin: "0 0 18px", color: "#94a3b8", fontSize: 14 }}>
        {state.data?.video_title || "Test your understanding topic by topic."}
      </p>

      {totalQ === 0 ? (
        <div style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 22, color: "#94a3b8" }}>
          No quiz available yet. Generate one from{" "}
          <Link to="/studio" style={{ color: "#a5b4fc" }}>
            New video
          </Link>
          .
        </div>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 14, padding: "12px 18px", marginBottom: 18, fontSize: 14 }}>
            <span>Answered: <strong>{answered}</strong> / {totalQ}</span>
            <span style={{ color: "#4ade80", fontWeight: 700 }}>Score: {score} / {totalQ}</span>
          </div>

          {segments.map((seg, sIdx) => (
            <div key={sIdx} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#94a3b8", marginBottom: 8 }}>
                Topic {sIdx + 1} ({formatSec(seg.start_time)})
              </div>
              {(seg.questions || []).filter((q) => !q.error).map((q, qIdx) => {
                const key = `${sIdx}-${qIdx}`;
                const chosen = state.selectedAnswers[key];
                const isCorrect = chosen === q.correct_answer;
                return (
                  <div key={qIdx} style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 18, marginBottom: 12 }}>
                    <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 10 }}>{qIdx + 1}. {q.question}</div>
                    {(q.options || []).map((opt, oIdx) => (
                      <label key={oIdx} style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 10px", borderRadius: 9, marginBottom: 5, cursor: "pointer", fontSize: 13.5, background: chosen === opt ? "rgba(79,70,229,0.22)" : "transparent" }}>
                        <input
                          type="radio"
                          name={key}
                          checked={chosen === opt}
                          onChange={() => setState((s) => ({ ...s, selectedAnswers: { ...s.selectedAnswers, [key]: opt } }))}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                    {chosen && (
                      <div style={{ marginTop: 9, fontSize: 13, fontWeight: 600, color: isCorrect ? "#4ade80" : "#f87171", display: "flex", alignItems: "center", gap: 6 }}>
                        {isCorrect ? (
                          <>
                            <CheckCircle2 size={15} /> Correct!
                          </>
                        ) : (
                          <>
                            <XCircle size={15} /> Answer: {q.correct_answer}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function HistoryPage({ state, setState, headers }) {
  const navigate = useNavigate();

  async function openItem(item) {
    const id = item.id ?? item.video_history_id;
    if (!id) return;
    setState((s) => ({ ...s, loading: true, error: "", selectedAnswers: {} }));
    try {
      const res = await axios.get(`${API_BASE}/history/${id}`, { headers });
      const detail = res.data || {};
      const normalized = detail.results || detail.segments || [];
      const resolvedTitle = detail.video?.video_title || item.video_title || `Lecture (${item.video_id})`;
      setState((s) => ({
        ...s,
        loading: false,
        videoUrl: detail.video?.video_url || item.video_url || s.videoUrl,
        startAtSec: 0,
        data: {
          video_history_id: id,
          video_id: detail.video?.video_id || item.video_id,
          video_title: resolvedTitle,
          total_segments_found: detail.video?.total_segments ?? normalized.length,
          segments_processed: normalized.length,
          results: normalized,
        },
      }));
      navigate("/studio");
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.response?.data?.detail || "Could not open history item." }));
    }
  }

  return (
    <div>
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800 }}>Your history</h1>
      <p style={{ margin: "0 0 20px", color: "#94a3b8", fontSize: 14 }}>
        Saved lectures under your account ({state.historyList.length}). Click any lecture to open notes &amp; quiz.
      </p>

      {state.historyList.length === 0 ? (
        <div style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 22, color: "#94a3b8" }}>
          No lectures in your history yet. Process one on{" "}
          <Link to="/studio" style={{ color: "#a5b4fc" }}>
            New video
          </Link>
          .
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {state.historyList.map((item, idx) => {
            const displayName = item.video_title || `Lecture (${item.video_id})`;
            return (
              <div
                key={item.id ?? idx}
                onClick={() => openItem(item)}
                className="skimly-card-hover"
                style={{
                  background: "#11172a",
                  border: "1px solid rgba(148,163,184,0.16)",
                  borderRadius: 15,
                  padding: "16px 18px",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: "rgba(79,70,229,0.18)",
                      border: "1px solid rgba(129,140,248,0.28)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#a5b4fc",
                      flexShrink: 0,
                    }}
                  >
                    <PlayCircle size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "#f8fafc" }}>{displayName}</div>
                    <div style={{ fontSize: 12.5, color: "#94a3b8", marginTop: 4, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={12} /> {formatReadableDate(item.processed_at)}
                      </span>
                      <span>· {item.total_segments ?? 0} topics</span>
                    </div>
                  </div>
                </div>

                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#93c5fd",
                    background: "rgba(59,130,246,0.16)",
                    border: "1px solid rgba(96,165,250,0.28)",
                    padding: "5px 12px",
                    borderRadius: 999,
                  }}
                >
                  {item.mode || "semantic"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EvalPage({ evalSummary }) {
  return (
    <div>
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800 }}>Eval summary</h1>
      <p style={{ margin: "0 0 18px", color: "#94a3b8", fontSize: 14 }}>
        Aggregate performance metrics across processed runs.
      </p>

      {!evalSummary ? (
        <div style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 22, color: "#94a3b8" }}>
          No evaluation metrics available.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {Object.entries(evalSummary).map(([groupKey, groupVal]) => (
            <div key={groupKey} style={{ background: "#11172a", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 18 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#93c5fd", marginBottom: 12, textTransform: "uppercase" }}>
                {groupKey.replaceAll("_", " ")}
              </div>
              {groupVal && typeof groupVal === "object" && !Array.isArray(groupVal) ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
                  {Object.entries(groupVal).map(([k, v]) => (
                    <div key={k} style={{ background: "#090d1a", border: "1px solid #1e293b", borderRadius: 11, padding: 12, overflowWrap: "anywhere" }}>
                      <div style={{ fontSize: 11.5, color: "#94a3b8" }}>{k.replaceAll("_", " ")}</div>
                      <div style={{ fontSize: 14.5, fontWeight: 700, marginTop: 4 }}>
                        {typeof v === "object" ? JSON.stringify(v) : String(v)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 13.5, overflowWrap: "anywhere" }}>{JSON.stringify(groupVal)}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("skimly_user") || "null");
    } catch {
      return null;
    }
  });
  const [isLight, setIsLight] = useState(false);

  const [state, setState] = useState({
    videoUrl: "",
    mode: "semantic",
    similarityThreshold: 0.45,
    maxSegments: 5,
    difficulty: "medium",
    questionsPerSegment: 2,
    loading: false,
    error: "",
    startAtSec: 0,
    data: null,
    historyList: [],
    selectedAnswers: {},
  });

  const [evalSummary, setEvalSummary] = useState(null);
  const authHeaders = user?.id ? { "X-User-Id": String(user.id) } : {};

  async function refreshUserHistory(currentUser = user) {
    if (!currentUser?.id) {
      setState((s) => ({ ...s, historyList: [] }));
      return;
    }
    try {
      const res = await axios.get(`${API_BASE}/history`, {
        headers: { "X-User-Id": String(currentUser.id) },
      });
      setState((s) => ({ ...s, historyList: res.data?.history || [] }));
    } catch {
      // ignore
    }
  }

  async function refreshEval() {
    try {
      const res = await axios.get(`${API_BASE}/evaluation`);
      setEvalSummary(res.data || null);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    refreshEval();
  }, []);

  useEffect(() => {
    refreshUserHistory(user);
  }, [user]);

  function handleAuthSuccess(u) {
    setUser(u);
    localStorage.setItem("skimly_user", JSON.stringify(u));
  }

  function handleLogout() {
    setUser(null);
    localStorage.removeItem("skimly_user");
    setState((s) => ({ ...s, data: null, historyList: [], selectedAnswers: {} }));
  }

  async function handleDataReady(newData) {
    setState((s) => ({ ...s, loading: false, startAtSec: 0, data: newData }));
    await Promise.all([refreshUserHistory(user), refreshEval()]);
  }

  const protectedWrapper = (element) =>
    user ? (
      <DashboardShell user={user} onLogout={handleLogout}>
        {element}
      </DashboardShell>
    ) : (
      <Navigate to="/auth" replace />
    );

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <WelcomePage
              user={user}
              isLight={isLight}
              onToggleTheme={() => setIsLight((v) => !v)}
              onQuickStart={(url) => setState((s) => ({ ...s, videoUrl: url }))}
            />
          }
        />
        <Route path="/auth" element={<AuthPage onAuthSuccess={handleAuthSuccess} />} />
        <Route
          path="/studio"
          element={protectedWrapper(
            <StudioPage state={state} setState={setState} headers={authHeaders} onDataReady={handleDataReady} />
          )}
        />
        <Route
          path="/notes"
          element={protectedWrapper(<NotesPage state={state} setState={setState} />)}
        />
        <Route
          path="/quiz"
          element={protectedWrapper(<QuizPage state={state} setState={setState} />)}
        />
        <Route
          path="/history"
          element={protectedWrapper(<HistoryPage state={state} setState={setState} headers={authHeaders} />)}
        />
        <Route
          path="/eval"
          element={protectedWrapper(<EvalPage evalSummary={evalSummary} />)}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}