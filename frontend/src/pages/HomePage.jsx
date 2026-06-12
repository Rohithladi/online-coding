import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Landing() {
  const [loaded, setLoaded] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('landingDark');
    return saved ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    localStorage.setItem('landingDark', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

        /* ── CSS variables ── */
        :root {
          --bg:        #F7F5F0;
          --surface:   #FFFFFF;
          --border:    #E8E3D9;
          --text:      #1A1614;
          --muted:     #7A7268;
          --accent:    #D4622A;
          --accent2:   #E8945A;
          --glow:      rgba(212,98,42,0.18);
          --noise-opacity: 0.025;
        }
        .dark {
          --bg:        #0E0C0A;
          --surface:   #161310;
          --border:    #2A2420;
          --text:      #F0EDE8;
          --muted:     #7A7268;
          --accent:    #E8774A;
          --accent2:   #F5A87A;
          --glow:      rgba(232,119,74,0.22);
          --noise-opacity: 0.04;
        }

        *, *::before, *::after { box-sizing: border-box; margin: 0; }

        .landing-root {
          font-family: 'DM Sans', sans-serif;
          background-color: var(--bg);
          color: var(--text);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          transition: background-color 0.4s ease, color 0.4s ease;
          position: relative;
          overflow: hidden;
        }

        /* Noise */
        .landing-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='var(--noise-opacity)'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 0;
        }

        /* Big decorative circle */
        .deco-circle {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          transition: background 0.5s ease;
        }
        .deco-c1 {
          width: 600px; height: 600px;
          top: -200px; right: -180px;
          background: radial-gradient(circle, var(--glow) 0%, transparent 70%);
          filter: blur(40px);
        }
        .deco-c2 {
          width: 400px; height: 400px;
          bottom: -120px; left: -100px;
          background: radial-gradient(circle, var(--glow) 0%, transparent 70%);
          filter: blur(60px);
          opacity: 0.6;
        }

        /* Geometric line grid */
        .geo-lines {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 60px 60px;
          opacity: 0.4;
          pointer-events: none;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
        }

        /* ── Nav ── */
        .nav {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.5rem 2.5rem;
          border-bottom: 1px solid var(--border);
          backdrop-filter: blur(8px);
          background: rgba(var(--surface-rgb, 255,255,255), 0.5);
          transition: border-color 0.4s ease;
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .nav-logo-icon {
          width: 34px; height: 34px;
          border-radius: 9px;
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .nav-logo-text {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1.1rem;
          color: var(--text);
          letter-spacing: -0.02em;
        }
        .nav-logo-text span { color: var(--accent); }

        .mode-toggle {
          width: 42px; height: 42px;
          border-radius: 50%;
          border: 1px solid var(--border);
          background: var(--surface);
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: border-color 0.2s, transform 0.2s, background 0.3s;
          color: var(--muted);
        }
        .mode-toggle:hover {
          border-color: var(--accent);
          transform: rotate(20deg);
          color: var(--accent);
        }

        /* ── Hero layout ── */
        .hero {
          flex: 1;
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 3rem;
          max-width: 1180px;
          margin: 0 auto;
          padding: 5rem 2.5rem 4rem;
          width: 100%;
        }

        @media (max-width: 768px) {
          .hero {
            grid-template-columns: 1fr;
            padding: 3rem 1.5rem;
            text-align: center;
          }
          .hero-actions { justify-content: center; }
          .hero-right { order: -1; }
          .nav { padding: 1.25rem 1.5rem; }
        }

        /* Entrance animation */
        .fade-up {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1);
        }
        .fade-up.visible { opacity: 1; transform: translateY(0); }

        /* ── Left content ── */
        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--accent);
          background: color-mix(in srgb, var(--accent) 10%, transparent);
          border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
          border-radius: 999px;
          padding: 5px 14px 5px 8px;
          margin-bottom: 1.5rem;
          font-family: 'Syne', sans-serif;
          width: fit-content;
        }
        .eyebrow-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: var(--accent);
          animation: pulse-dot 2s ease-in-out infinite;
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.7); }
        }

        .hero-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(2.6rem, 5vw, 4rem);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -0.03em;
          color: var(--text);
          margin-bottom: 1.5rem;
        }
        .hero-title .accent-word {
          color: var(--accent);
          position: relative;
          display: inline-block;
        }
        .hero-title .accent-word::after {
          content: '';
          position: absolute;
          bottom: 2px; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, var(--accent), var(--accent2));
          border-radius: 2px;
          transform: scaleX(0);
          transform-origin: left;
          animation: underline-grow 0.8s 0.6s cubic-bezier(0.22,1,0.36,1) forwards;
        }
        @keyframes underline-grow { to { transform: scaleX(1); } }

        .hero-desc {
          font-size: 1.05rem;
          line-height: 1.75;
          color: var(--muted);
          margin-bottom: 2.5rem;
          max-width: 420px;
          font-weight: 300;
        }

        .hero-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0.8rem 1.75rem;
          background: linear-gradient(135deg, var(--accent), var(--accent2));
          color: #fff;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.9rem;
          letter-spacing: 0.02em;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          text-decoration: none;
          position: relative;
          overflow: hidden;
          transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease;
          box-shadow: 0 6px 24px var(--glow);
        }
        .btn-primary::before {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0.15);
          opacity: 0;
          transition: opacity 0.2s;
        }
        .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 12px 36px var(--glow); }
        .btn-primary:hover::before { opacity: 1; }

        .btn-ghost {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0.8rem 1.75rem;
          background: transparent;
          color: var(--text);
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.9rem;
          letter-spacing: 0.02em;
          border: 1px solid var(--border);
          border-radius: 12px;
          cursor: pointer;
          text-decoration: none;
          transition: border-color 0.2s, color 0.2s, transform 0.25s cubic-bezier(0.34,1.56,0.64,1), background 0.2s;
        }
        .btn-ghost:hover {
          border-color: var(--accent);
          color: var(--accent);
          transform: translateY(-3px);
          background: color-mix(in srgb, var(--accent) 5%, transparent);
        }

        /* Proof strip */
        .proof-strip {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-top: 2.5rem;
          flex-wrap: wrap;
        }
        .proof-item {
          display: flex;
          flex-direction: column;
        }
        .proof-num {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1.3rem;
          color: var(--text);
          line-height: 1;
        }
        .proof-label {
          font-size: 0.72rem;
          color: var(--muted);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-top: 2px;
        }
        .proof-div {
          width: 1px;
          height: 32px;
          background: var(--border);
          flex-shrink: 0;
        }

        /* ── Right visual ── */
        .hero-right {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .code-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 1.75rem;
          width: 100%;
          max-width: 400px;
          box-shadow: 0 30px 80px rgba(0,0,0,0.12);
          position: relative;
          transition: background 0.4s ease, border-color 0.4s ease;
        }
        .dark .code-card { box-shadow: 0 30px 80px rgba(0,0,0,0.5); }

        /* Card glow */
        .code-card::before {
          content: '';
          position: absolute;
          inset: -1px;
          border-radius: 21px;
          background: linear-gradient(135deg, var(--accent), transparent 60%);
          opacity: 0.25;
          z-index: -1;
          pointer-events: none;
        }

        .card-topbar {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 1.25rem;
        }
        .dot { width: 10px; height: 10px; border-radius: 50%; }
        .dot-r { background: #FF5F57; }
        .dot-y { background: #FEBC2E; }
        .dot-g { background: #28C840; }

        .card-lang-tag {
          margin-left: auto;
          font-size: 0.68rem;
          font-family: 'Syne', sans-serif;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: var(--accent);
          background: color-mix(in srgb, var(--accent) 10%, transparent);
          border: 1px solid color-mix(in srgb, var(--accent) 20%, transparent);
          border-radius: 6px;
          padding: 2px 8px;
          text-transform: uppercase;
        }

        .code-block {
          background: var(--bg);
          border-radius: 12px;
          padding: 1.25rem;
          font-family: 'Fira Code', 'Courier New', monospace;
          font-size: 0.78rem;
          line-height: 1.8;
          color: var(--muted);
          margin-bottom: 1.25rem;
          border: 1px solid var(--border);
          transition: background 0.4s, border-color 0.4s;
        }
        .code-block .kw { color: var(--accent); font-weight: 600; }
        .code-block .fn { color: #5BA3E0; }
        .code-block .str { color: #7EC76B; }
        .code-block .cmt { color: var(--muted); font-style: italic; opacity: 0.7; }
        .code-block .num { color: #C792EA; }

        .card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }
        .verdict-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.78rem;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(52, 211, 153, 0.12);
          color: #34D399;
          border: 1px solid rgba(52, 211, 153, 0.25);
          letter-spacing: 0.04em;
        }
        .verdict-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #34D399;
          animation: pulse-dot 1.5s ease-in-out infinite;
        }

        .card-stats {
          display: flex;
          gap: 1rem;
        }
        .card-stat {
          font-size: 0.72rem;
          color: var(--muted);
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 1px;
        }
        .card-stat strong {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.85rem;
          color: var(--text);
        }

        /* Floating labels */
        .float-chip {
          position: absolute;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 8px 14px;
          font-size: 0.72rem;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          color: var(--text);
          display: flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
          transition: background 0.4s, border-color 0.4s;
          animation: floatY 3s ease-in-out infinite;
        }
        .dark .float-chip { box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
        .float-chip-1 {
          top: -16px; left: -20px;
          animation-delay: 0s;
        }
        .float-chip-2 {
          bottom: -14px; right: -20px;
          animation-delay: 1.5s;
        }
        @keyframes floatY {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .chip-icon { font-size: 1rem; line-height: 1; }

        /* ── Footer note ── */
        .footer-note {
          position: relative;
          z-index: 2;
          text-align: center;
          padding: 1.5rem;
          font-size: 0.72rem;
          color: var(--muted);
          letter-spacing: 0.06em;
          border-top: 1px solid var(--border);
          text-transform: uppercase;
          transition: border-color 0.4s;
        }
      `}</style>

      <div className="landing-root">
        <div className="deco-circle deco-c1" />
        <div className="deco-circle deco-c2" />
        <div className="geo-lines" />

        {/* ── Nav ── */}
        <nav className="nav">
          <a href="/" className="nav-logo" style={{ textDecoration: 'none' }}>
            <div className="nav-logo-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
            </div>
            <span className="nav-logo-text">Code<span>Champ</span></span>
          </a>

          <button
            className="mode-toggle"
            onClick={() => setDarkMode(d => !d)}
            aria-label="Toggle theme"
          >
            {darkMode ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </nav>

        {/* ── Hero ── */}
        <section className="hero">
          {/* Left */}
          <div className={`fade-up ${loaded ? 'visible' : ''}`} style={{ transitionDelay: '0.05s' }}>
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              Online Judge Platform
            </div>

            <h1 className="hero-title">
              Sharpen your<br />
              <span className="accent-word">coding edge</span><br />
              daily.
            </h1>

            <p className="hero-desc">
              Tackle hand-crafted algorithmic problems, get instant verdicts,
              and climb the leaderboard — one submission at a time.
            </p>

            <div className="hero-actions">
              <Link to="/login" className="btn-primary" style={{ textDecoration: 'none' }}>
                Start Solving
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
              <Link to="/register" className="btn-ghost" style={{ textDecoration: 'none' }}>
                Create Account
              </Link>
            </div>

            <div className="proof-strip">
              <div className="proof-item">
                <span className="proof-num">2.4k+</span>
                <span className="proof-label">Problems</span>
              </div>
              <div className="proof-div" />
              <div className="proof-item">
                <span className="proof-num">18k</span>
                <span className="proof-label">Users</span>
              </div>
              <div className="proof-div" />
              <div className="proof-item">
                <span className="proof-num">98%</span>
                <span className="proof-label">Uptime</span>
              </div>
            </div>
          </div>

          {/* Right — Code Card */}
          <div className={`hero-right fade-up ${loaded ? 'visible' : ''}`} style={{ transitionDelay: '0.2s' }}>
            <div style={{ position: 'relative' }}>
              {/* Floating chips */}
              <div className="float-chip float-chip-1">
                <span className="chip-icon">🏆</span> Rank #42
              </div>
              <div className="float-chip float-chip-2">
                <span className="chip-icon">⚡</span> 12ms runtime
              </div>

              <div className="code-card">
                <div className="card-topbar">
                  <span className="dot dot-r" /><span className="dot dot-y" /><span className="dot dot-g" />
                  <span className="card-lang-tag">Python 3</span>
                </div>

                <div className="code-block">
                  <div><span className="cmt"># Two Sum — find indices</span></div>
                  <div><span className="kw">def </span><span className="fn">two_sum</span>(nums, target):</div>
                  <div>&nbsp;&nbsp;seen = {"{}"}</div>
                  <div>&nbsp;&nbsp;<span className="kw">for </span>i, n <span className="kw">in </span><span className="fn">enumerate</span>(nums):</div>
                  <div>&nbsp;&nbsp;&nbsp;&nbsp;diff = target - n</div>
                  <div>&nbsp;&nbsp;&nbsp;&nbsp;<span className="kw">if </span>diff <span className="kw">in </span>seen:</div>
                  <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="kw">return </span>[seen[diff], i]</div>
                  <div>&nbsp;&nbsp;&nbsp;&nbsp;seen[n] = i</div>
                </div>

                <div className="card-footer">
                  <div className="verdict-badge">
                    <span className="verdict-dot" />
                    Accepted
                  </div>
                  <div className="card-stats">
                    <div className="card-stat">
                      <strong>O(n)</strong>
                      <span>Time</span>
                    </div>
                    <div className="card-stat">
                      <strong>O(n)</strong>
                      <span>Space</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer className="footer-note">
          CodeChamp &mdash; Sharpen your craft &mdash; {new Date().getFullYear()}
        </footer>
      </div>
    </>
  );
}