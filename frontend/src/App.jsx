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

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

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

function ThemeButton({isLight, onToggleTheme}) {
  return <button className="theme-button" type="button" onClick={onToggleTheme} aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}>{isLight ? <Moon size={19}/> : <Sun size={19}/>}</button>;
}
function Brand() { return <Link className="brand" to="/"><span><Layers size={21}/></span>Skimly</Link>; }
function WelcomePage({ user, onQuickStart, isLight, onToggleTheme }) {
  const [heroUrl, setHeroUrl] = useState("");
  const navigate = useNavigate();
  const destination = user ? "/studio" : "/auth";
  function handleGetStarted(e) { e.preventDefault(); onQuickStart(heroUrl.trim()); navigate(destination); }
  return <div className="landing modern-home">
    <header className="landing-nav"><div className="landing-wrap nav-inner"><Brand/><nav aria-label="Main navigation"><a href="#home">Home</a><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#faq">FAQs</a></nav><div className="nav-actions"><ThemeButton isLight={isLight} onToggleTheme={onToggleTheme}/><Link className="primary" to={destination}>{user ? "Workspace" : "Get started"}<ArrowRight size={16}/></Link></div></div></header>
    <main id="home">
      <section className="landing-wrap modern-hero">
        <div className="hero-intro">
          <span className="product-tag">
  <span /> Your AI-powered study companion
</span>

<h1>
  Turn lectures into<br />
  <em>smarter learning.</em>
</h1>

<p>
  Transform video lectures into meaningful chapters,
  concise study notes, and interactive quizzes.
  Learn smarter, at your own pace.
</p>
            <form className="hero-form" onSubmit={handleGetStarted}><Video size={20}/><input aria-label="YouTube lecture link" placeholder="Paste a YouTube lecture link" value={heroUrl} onChange={e=>setHeroUrl(e.target.value)}/><button className="primary">Start learning <ArrowRight size={17}/></button></form><small className="hero-hint">Works with captioned YouTube lectures</small></div>
    <div className="modern-demo"><div className="demo-window"><div className="demo-toolbar"><Brand/><span>Learning studio</span><span className="demo-label">Preview</span></div><div className="demo-content"><div className="demo-left"><div className="demo-video"><div className="demo-art"><span>LECTURE 01</span><strong>Machine<br/>learning</strong><svg viewBox="0 0 200 130" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M15 65L80 20 145 65 80 110 15 65M80 20L80 110M15 65H145M145 65L185 25M145 65L185 105"/></g>{[[15,65],[80,20],[80,110],[145,65],[185,25],[185,105]].map(([x,y])=><circle key={x+','+y} cx={x} cy={y} r="6" fill="currentColor"/>)}</svg></div><PlayCircle size={38}/></div><div className="demo-timeline"><i/><i/><i/><i/></div><div className="demo-time"><span>04:32</span><span>24:10</span></div><h3>Introduction to machine learning</h3><div className="demo-tabs"><span><BookOpen size={15}/> Notes</span><span><HelpCircle size={15}/> Quiz</span></div></div><aside className="demo-chapters"><h3>Chapters <Layers size={16}/></h3>{[["00:00","Introduction"],["04:32","Types of learning"],["12:18","Model training"],["19:40","Evaluation"]].map(([time,title],i)=><div className={i===1?'selected':''} key={time}><small>{time}</small><span>{title}</span>{i===1&&<PlayCircle size={15}/>}</div>)}</aside></div></div><p className="demo-caption">Illustrative workspace preview</p></div></section>
    <section id="features" className="landing-wrap modern-features"><div className="section-heading"><h2>Make every lecture count.</h2><p>Everything you need to revisit what matters.</p></div><div className="feature-grid">{[[Layers,"Smart chapters","Jump directly to a topic."],[BookOpen,"Study notes","Review and download key concepts."],[HelpCircle,"Practice quizzes","Check what you have learned."]].map(([Icon,title,desc])=><article className="feature-card" key={title}><span className="feature-icon"><Icon size={23}/></span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
    <section id="how-it-works" className="landing-wrap modern-steps"><h2>From video to understanding.</h2><div className="step-row">{[["01","Paste a link"],["02","Explore chapters"],["03","Study and practice"]].map(([n,t])=><div key={n}><span>{n}</span><strong>{t}</strong></div>)}</div><Link className="primary" to={destination}>Try Skimly <ArrowRight size={16}/></Link></section><section id="faq" className="landing-wrap faq-section"><div className="faq-intro"><span className="product-tag">GOOD TO KNOW</span><h2>Frequently asked questions</h2><p>Everything you need to get started.</p></div><div className="faq-list">{[["Which videos can I use?","Use a YouTube lecture with accessible English captions."],["How are chapters created?","Skimly uses transcript segmentation to organize lectures into sections with timestamps."],["Can I download my notes?","Yes. Generated study notes can be exported as a PDF from the workspace."],["Can I revisit a previous lecture?","Sign in to access your saved lecture history."]].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section></main>
    <footer className="modern-footer"><div className="landing-wrap"><div className="footer-main"><div><Brand/><p>A simpler way to learn from lectures.</p></div><div><strong>Explore</strong><a href="#features">Features</a><a href="#how-it-works">How it works</a></div><div><strong>Workspace</strong><Link to={destination}>Learning studio</Link><Link to={destination}>Study notes & quizzes</Link></div><div><strong>Help</strong><a href="#faq">FAQs</a><a href="#home">Back to top ↑</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Skimly</span><span>Built for focused learning.</span></div></div></footer>
  </div>;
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
      const endpoint =
        mode === "signup" ? "/auth/signup" : "/auth/login";

      const body =
        mode === "signup"
          ? { name, email, password }
          : { email, password };

      const res = await axios.post(`${API_BASE}${endpoint}`, body);

      onAuthSuccess(res.data.user);
      navigate("/studio");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="auth-layout"
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at top, rgba(79,70,229,0.22), transparent 50%), var(--bg)",
        color: "var(--text)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div className="auth-story">
        <Brand />

        <div>
          <span className="eyebrow">YOUR STUDY SPACE</span>

          <h1>Make every lecture count.</h1>

          <p>
            One place for your chapters, notes and practice questions.
          </p>

          <div className="auth-benefit">
            <BookOpen /> Organized study notes
          </div>

          <div className="auth-benefit">
            <HelpCircle /> Practice at your pace
          </div>
        </div>
      </div>

      <div
        className="auth-card"
        style={{
          width: "100%",
          maxWidth: 430,
          background: "var(--surface)",
          border: "1px solid rgba(148,163,184,0.18)",
          borderRadius: 20,
          padding: 28,
          boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 14,
            color: "var(--accent-text)",
            fontWeight: 600,
          }}
        >
          <Layers size={18} /> Skimly
        </div>

        <div
          style={{
            fontWeight: 600,
            fontSize: 22,
            marginBottom: 6,
          }}
        >
          {mode === "signup"
            ? "Create your account"
            : "Welcome back"}
        </div>

        <div
          style={{
            fontSize: 13.5,
            color: "var(--muted)",
            marginBottom: 20,
          }}
        >
          {mode === "signup"
            ? "New here? Sign up to save your own lecture history and PDF notes."
            : "Log in to open your saved lectures, notes, and quiz scores."}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
            marginBottom: 18,
            background: "var(--bg)",
            padding: 5,
            borderRadius: 11,
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            style={{
              padding: "9px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              background:
                mode === "login" ? "var(--primary)" : "transparent",
              color: mode === "login" ? "#fff" : "var(--text)",
            }}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            style={{
              padding: "9px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              background:
                mode === "signup" ? "var(--primary)" : "transparent",
              color: mode === "signup" ? "#fff" : "var(--text)",
            }}
          >
            Sign up
          </button>
        </div>

        {error && (
          <div
            style={{
              background: "rgba(239,68,68,0.15)",
              border: "1px solid rgba(248,113,113,0.4)",
              color: "var(--danger)",
              padding: 11,
              borderRadius: 10,
              fontSize: 13,
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "grid", gap: 12 }}
        >
          {mode === "signup" && (
            <input
              type="text"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                padding: "12px 13px",
                borderRadius: 10,
                border: "1px solid var(--border)",
                background: "var(--bg)",
                color: "var(--text)",
              }}
            />
          )}

          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: "12px 13px",
              borderRadius: 10,
              border: "1px solid var(--border)",
              background: "var(--bg)",
              color: "var(--text)",
            }}
          />

          <input
            type="password"
            required
            placeholder="Password (min 4 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              padding: "12px 13px",
              borderRadius: 10,
              border: "1px solid var(--border)",
              background: "var(--bg)",
              color: "var(--text)",
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "12px 14px",
              borderRadius: 10,
              border: "none",
              background:
                "linear-gradient(135deg, var(--primary), var(--primary2))",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
              marginTop: 4,
            }}
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
              ? "Create Account"
              : "Login"}
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            fontSize: 13,
            color: "var(--muted)",
            textAlign: "center",
          }}
        >
          <Link
            to="/"
            style={{
              color: "var(--accent-text)",
              textDecoration: "none",
            }}
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

function DashboardShell({ user, onLogout, children, isLight, onToggleTheme }) {
  const navItems = [
    { to: "/studio", label: "Learning studio", icon: Video },
    { to: "/notes", label: "Notes & PDF", icon: BookOpen },
    { to: "/quiz", label: "Quiz", icon: HelpCircle },
    { to: "/history", label: "History", icon: History },
    { to: "/eval", label: "Research evaluation", icon: BarChart3 },
  ];

  return (
    <div className="skimly-dash-shell" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <aside
        className="skimly-sidebar"
        style={{
          background: "var(--surface)",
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
              color: "var(--text)",
              fontWeight: 600,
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
                background: "linear-gradient(135deg, var(--primary), var(--primary2))",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Layers size={15} color="#fff" />
            </span>
            Skimly
          </Link>

          <div className="sidebar-caption">WORKSPACE</div><div className="skimly-sidebar-nav" style={{ marginTop: 14 }}>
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
                  background: isActive ? "var(--soft)" : "transparent",
                  border: isActive ? "1px solid rgba(129,140,248,0.35)" : "1px solid transparent",
                  color: isActive ? "var(--accent-text)" : "var(--text)",
                })}
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </div>
        </div>

        <div style={{ borderTop: "1px solid rgba(148,163,184,0.12)", paddingTop: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 600, padding: "0 8px", color: "var(--text)" }}>{user?.name}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", padding: "2px 8px 10px", overflowWrap: "anywhere" }}>{user?.email}</div>
          <button
            type="button"
            onClick={onLogout}
            style={{
              width: "100%",
              padding: "9px 10px",
              borderRadius: 9,
              border: "1px solid var(--border)",
              background: "var(--surface)",
              color: "var(--danger)",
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

      <main className="workspace-main" style={{ padding: "26px clamp(16px, 3vw, 36px)", overflowY: "auto" }}>
        <div className="skimly-container"><div className="workspace-top"><span>My workspace</span><ThemeButton isLight={isLight} onToggleTheme={onToggleTheme}/></div>{children}</div>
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
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 600 }}>Learning studio</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
        Paste a YouTube lecture link and customize your notes &amp; quiz preferences.
      </p>

      <form
        onSubmit={handleGenerate}
        style={{
          background: "var(--surface)",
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
            aria-label="YouTube video URL"
            placeholder="https://www.youtube.com/watch?v=..."
            value={state.videoUrl}
            onChange={(e) => setState((s) => ({ ...s, videoUrl: e.target.value }))}
            style={{
              flex: 1,
              minWidth: 220,
              padding: "12px 14px",
              borderRadius: 11,
              border: "1px solid var(--border)",
              background: "var(--bg)",
              color: "var(--text)",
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
              background: state.loading ? "var(--border)" : "linear-gradient(135deg, var(--primary), var(--primary2))",
              color: "#fff",
              fontWeight: 600,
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

        <div className="skimly-studio-controls" style={{ fontSize: 13, color: "var(--text)" }}>
          <label>
            Quiz difficulty
            <select
              value={state.difficulty}
              onChange={(e) => setState((s) => ({ ...s, difficulty: e.target.value }))}
              style={{ width: "100%", marginTop: 6, padding: "9px 10px", borderRadius: 9, border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="mixed">Mixed</option>
            </select>
          </label>

          <label>
            Topics to process: <strong style={{ color: "var(--accent-text)" }}>{state.maxSegments}</strong>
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
            Questions per topic: <strong style={{ color: "var(--accent-text)" }}>{state.questionsPerSegment}</strong>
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
              style={{ width: "100%", marginTop: 6, padding: "9px 10px", borderRadius: 9, border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}
            >
              <option value="semantic">Semantic (MiniLM)</option>
              <option value="baseline">Baseline (Fixed)</option>
            </select>
          </label>
        </div>
      </form>

      {state.error && (
        <div style={{ background: "rgba(239,68,68,0.16)", border: "1px solid rgba(248,113,113,0.4)", color: "var(--danger)", padding: 12, borderRadius: 10, marginBottom: 16 }}>
          {state.error}
        </div>
      )}

      {state.loading && <div className="studio-status" role="status"><span className="loading-ring"/> <div><strong>Processing lecture</strong><p>Analyzing the transcript and generating study material. Please keep this page open.</p></div></div>}
      {!videoId && !state.loading && <div className="studio-empty"><span className="feature-icon"><Video size={28}/></span><h2>Your next lecture starts here</h2><p>Paste a YouTube link, select a segmentation method and generate your study material.</p><div className="empty-steps"><span>01 · Add lecture</span><span>02 · Configure</span><span>03 · Explore results</span></div></div>}
      {videoId && (
        <div className="skimly-studio-grid">
          <div style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 18, padding: 16 }}>
            {state.data?.video_title && (
              <div style={{ fontWeight: 600, fontSize: 15.5, marginBottom: 10, color: "var(--text)" }}>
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
                style={{ padding: "9px 14px", borderRadius: 9, border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
              >
                Open Notes &amp; PDF →
              </button>
              <button
                type="button"
                onClick={() => navigate("/quiz")}
                style={{ padding: "9px 14px", borderRadius: 9, border: "none", background: "var(--primary)", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
              >
                Practice Quiz →
              </button>
            </div>
          </div>

          <div style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 18, padding: 16, maxHeight: 460, overflowY: "auto" }}>
            <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 14.5 }}>
              Topic Segments ({segments.length})
            </div>
            {segments.length === 0 && <p style={{color:"var(--muted)",fontSize:14}}>Generate study material to see timestamped topic segments here.</p>}
            {segments.map((seg, i) => (
              <div key={i} style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 12, padding: 12, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <button
                    type="button"
                    onClick={() => setState((s) => ({ ...s, startAtSec: Math.floor(Number(seg.start_time) || 0) }))}
                    style={{ background: "#2563eb", color: "#fff", border: "none", borderRadius: 7, padding: "4px 9px", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
                  >
                    <Clock size={12} /> {formatSec(seg.start_time)} – {formatSec(seg.end_time)}
                  </button>
                  {seg.relevance_score != null && (
                    <span style={{ fontSize: 11.5, color: "var(--success)", fontWeight: 600 }}>
                      Relevance: {seg.relevance_score}
                    </span>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "var(--text)", lineHeight: 1.5 }}>{seg.transcript_text}</p>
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
          <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 600 }}>Study notes</h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>{title}</p>
        </div>

        {segments.length > 0 && (
          <button
            type="button"
            onClick={() => downloadNotesPdf(state.data?.video_title, state.data?.video_id, segments)}
            style={{
              padding: "10px 16px",
              borderRadius: 11,
              border: "none",
              background: "linear-gradient(135deg, var(--primary), var(--primary2))",
              color: "#fff",
              fontWeight: 600,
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
        <div style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 22, color: "var(--muted)" }}>
          No notes loaded yet. Process a video on{" "}
          <Link to="/studio" style={{ color: "var(--accent-text)" }}>
            New video
          </Link>{" "}
          or open one from{" "}
          <Link to="/history" style={{ color: "var(--accent-text)" }}>
            History
          </Link>
          .
        </div>
      ) : (
        segments.map((seg, idx) => {
          const lines = (seg.notes || "").split("\n").map(cleanBulletLine).filter(Boolean);
          return (
            <div key={idx} style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 18, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                <strong style={{ color: "var(--accent-text)", fontSize: 14.5 }}>
                  Topic {idx + 1} · {formatSec(seg.start_time)} – {formatSec(seg.end_time)}
                </strong>
                <button
                  type="button"
                  onClick={() => {
                    setState((s) => ({ ...s, startAtSec: Math.floor(Number(seg.start_time) || 0) }));
                    navigate("/studio");
                  }}
                  style={{ background: "var(--bg)", color: "var(--accent-text)", border: "1px solid var(--border)", borderRadius: 8, padding: "5px 11px", fontSize: 12, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5 }}
                >
                  <PlayCircle size={13} /> Watch segment
                </button>
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, color: "var(--text)", fontSize: 14, lineHeight: 1.65 }}>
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
    acc + (seg.questions || []).filter((q) => !q.error).reduce((qAcc, q, qIdx) => (
      !q.error && state.selectedAnswers[`${sIdx}-${qIdx}`] !== undefined && state.selectedAnswers[`${sIdx}-${qIdx}`] === q.correct_answer ? qAcc + 1 : qAcc
    ), 0)
  ), 0);

  return (
    <div>
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 600 }}>Quiz practice</h1>
      <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: 14 }}>
        {state.data?.video_title || "Test your understanding topic by topic."}
      </p>

      {totalQ === 0 ? (
        <div style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 22, color: "var(--muted)" }}>
          No quiz available yet. Generate one from{" "}
          <Link to="/studio" style={{ color: "var(--accent-text)" }}>
            New video
          </Link>
          .
        </div>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 14, padding: "12px 18px", marginBottom: 18, fontSize: 14 }}>
            <span>Answered: <strong>{answered}</strong> / {totalQ}</span>
            <span style={{ color: "var(--success)", fontWeight: 600 }}>Score: {score} / {totalQ}</span>
          </div>

          <div className="quiz-progress" role="progressbar" aria-label="Quiz completion" aria-valuenow={answered} aria-valuemax={totalQ}><i style={{width:`${Math.min(100,answered/totalQ*100)}%`}}/></div>
          {segments.map((seg, sIdx) => (
            <div key={sIdx} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)", marginBottom: 8 }}>
                Topic {sIdx + 1} ({formatSec(seg.start_time)})
              </div>
              {(seg.questions || []).filter((q) => !q.error).map((q, qIdx) => {
                const key = `${sIdx}-${qIdx}`;
                const chosen = state.selectedAnswers[key];
                const isCorrect = chosen === q.correct_answer;
                return (
                  <div key={qIdx} style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 18, marginBottom: 12 }}>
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
                      <div style={{ marginTop: 9, fontSize: 13, fontWeight: 600, color: isCorrect ? "var(--success)" : "var(--danger)", display: "flex", alignItems: "center", gap: 6 }}>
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
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 600 }}>Your history</h1>
      <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: 14 }}>
        Saved lectures under your account ({state.historyList.length}). Click any lecture to open notes &amp; quiz.
      </p>

      {state.historyList.length === 0 ? (
        <div style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 22, color: "var(--muted)" }}>
          No lectures in your history yet. Process one on{" "}
          <Link to="/studio" style={{ color: "var(--accent-text)" }}>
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
                  background: "var(--surface)",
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
                      color: "var(--accent-text)",
                      flexShrink: 0,
                    }}
                  >
                    <PlayCircle size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text)" }}>{displayName}</div>
                    <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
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
                    fontWeight: 600,
                    color: "var(--accent-text)",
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
      <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 600 }}>Research evaluation</h1>
      <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: 14 }}>
        Aggregate performance metrics across processed runs.
      </p>

      {!evalSummary ? (
        <div style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 22, color: "var(--muted)" }}>
          No evaluation metrics available.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {Object.entries(evalSummary).map(([groupKey, groupVal]) => (
            <div key={groupKey} style={{ background: "var(--surface)", border: "1px solid rgba(148,163,184,0.16)", borderRadius: 16, padding: 18 }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: "var(--accent-text)", marginBottom: 12, textTransform: "uppercase" }}>
                {groupKey.replaceAll("_", " ")}
              </div>
              {groupVal && typeof groupVal === "object" && !Array.isArray(groupVal) ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
                  {Object.entries(groupVal).map(([k, v]) => (
                    <div key={k} style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 11, padding: 12, overflowWrap: "anywhere" }}>
                      <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{k.replaceAll("_", " ")}</div>
                      <div style={{ fontSize: 14.5, fontWeight: 600, marginTop: 4 }}>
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
  const [isLight, setIsLight] = useState(() => localStorage.getItem("skimly_theme") !== "dark");
  useEffect(() => { document.documentElement.dataset.theme = isLight ? "light" : "dark"; localStorage.setItem("skimly_theme", isLight ? "light" : "dark"); }, [isLight]);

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
      <DashboardShell user={user} onLogout={handleLogout} isLight={isLight} onToggleTheme={() => setIsLight(v => !v)}>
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
        <Route path="/auth" element={<AuthPage onAuthSuccess={handleAuthSuccess} isLight={isLight} onToggleTheme={() => setIsLight(v => !v)} />} />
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