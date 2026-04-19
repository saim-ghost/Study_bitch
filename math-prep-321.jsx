import { useState, useEffect, useRef } from "react";

const chapters = [
  { id: 1, name: "Integration", priority: "🔴 TOP", group: "Calculus" },
  { id: 2, name: "Limits & Derivatives", priority: "🔴 TOP", group: "Calculus" },
  { id: 3, name: "Matrices & Determinants", priority: "🔴 TOP", group: "Algebra" },
  { id: 4, name: "Sequences & Series", priority: "🔴 TOP", group: "Algebra" },
  { id: 5, name: "Conic Sections", priority: "🔴 TOP", group: "Geometry" },
  { id: 6, name: "Vectors", priority: "🟡 MID", group: "Geometry" },
  { id: 7, name: "Permutations & Combinations", priority: "🟡 MID", group: "Algebra" },
  { id: 8, name: "Probability", priority: "🟡 MID", group: "Stats" },
  { id: 9, name: "Trigonometry", priority: "🟡 MID", group: "Trig" },
  { id: 10, name: "Functions & Graphs", priority: "🟡 MID", group: "Calculus" },
  { id: 11, name: "Binomial Theorem", priority: "🟢 LOW", group: "Algebra" },
  { id: 12, name: "Complex Numbers", priority: "🟢 LOW", group: "Algebra" },
];

const STEPS = [
  {
    key: "read",
    label: "3× READ",
    icon: "📖",
    color: "#e8c547",
    desc: "3 passes. First: big picture only. Second & third: zoom into details, names, formulas, connections.",
    action: "Mark each pass done",
    subs: ["Pass 1 — Big picture", "Pass 2 — Details", "Pass 3 — Connections"],
  },
  {
    key: "teach",
    label: "2× TEACH",
    icon: "🗣",
    color: "#e87d47",
    desc: "Close everything. Solve a problem or explain the concept out loud from memory. Hit a wall? That wall is gold — go back and reread just that part.",
    action: "Mark each round done",
    subs: ["Round 1 — First attempt", "Round 2 — Fill the gaps"],
  },
  {
    key: "write",
    label: "1× WRITE",
    icon: "✍️",
    color: "#e84747",
    desc: "Blank paper. Write every formula, method, or key idea you remember. No peeking. Then compare — every blank space is what you were about to forget.",
    action: "Mark complete",
    subs: ["Full dump — no notes"],
  },
];

const DAYS = 9;

export default function App() {
  const [progress, setProgress] = useState(() => {
    const init = {};
    chapters.forEach((c) => {
      init[c.id] = { read: [false, false, false], teach: [false, false], write: [false] };
    });
    return init;
  });

  const [activeChapter, setActiveChapter] = useState(null);
  const [activeStep, setActiveStep] = useState(null);
  const [timer, setTimer] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState("home"); // home | session
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const toggleSub = (chId, stepKey, idx) => {
    setProgress((p) => {
      const copy = { ...p, [chId]: { ...p[chId], [stepKey]: [...p[chId][stepKey]] } };
      copy[chId][stepKey][idx] = !copy[chId][stepKey][idx];
      return copy;
    });
  };

  const chapterDone = (ch) => {
    const p = progress[ch.id];
    return p.read.every(Boolean) && p.teach.every(Boolean) && p.write.every(Boolean);
  };

  const totalDone = chapters.filter(chapterDone).length;
  const pct = Math.round((totalDone / chapters.length) * 100);

  const startSession = (ch) => {
    setActiveChapter(ch);
    setActiveStep(0);
    setElapsed(0);
    setRunning(true);
    setView("session");
  };

  const stepProgress = (ch, stepIdx) => {
    const s = STEPS[stepIdx];
    const arr = progress[ch.id][s.key];
    return arr.filter(Boolean).length;
  };

  if (view === "session" && activeChapter) {
    const ch = activeChapter;
    const step = STEPS[activeStep];
    const arr = progress[ch.id][step.key];
    const allSubsDone = arr.every(Boolean);

    return (
      <div style={{
        minHeight: "100vh", background: "#0a0a0a", color: "#f0ede6",
        fontFamily: "'Courier New', monospace", padding: "0",
        display: "flex", flexDirection: "column"
      }}>
        {/* Header */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "20px 24px", borderBottom: "1px solid #1e1e1e"
        }}>
          <button onClick={() => { setView("home"); setRunning(false); }} style={{
            background: "none", border: "1px solid #333", color: "#888",
            padding: "6px 14px", cursor: "pointer", fontFamily: "inherit",
            fontSize: "12px", letterSpacing: "0.1em"
          }}>← BACK</button>
          <div style={{ fontSize: "11px", color: "#555", letterSpacing: "0.15em" }}>
            SESSION TIMER
          </div>
          <div style={{
            fontSize: "22px", fontWeight: "bold", color: step.color,
            fontVariantNumeric: "tabular-nums"
          }}>{fmt(elapsed)}</div>
        </div>

        {/* Chapter name */}
        <div style={{ padding: "28px 24px 0" }}>
          <div style={{ fontSize: "11px", color: "#555", letterSpacing: "0.2em", marginBottom: "6px" }}>
            NOW STUDYING
          </div>
          <div style={{ fontSize: "26px", fontWeight: "bold", letterSpacing: "-0.02em" }}>
            {ch.name}
          </div>
        </div>

        {/* Step tabs */}
        <div style={{ display: "flex", padding: "24px 24px 0", gap: "8px" }}>
          {STEPS.map((s, i) => (
            <button key={s.key} onClick={() => setActiveStep(i)} style={{
              flex: 1, padding: "10px 0", background: activeStep === i ? s.color : "#111",
              border: `1px solid ${activeStep === i ? s.color : "#222"}`,
              color: activeStep === i ? "#0a0a0a" : "#555",
              fontFamily: "inherit", fontSize: "11px", fontWeight: "bold",
              letterSpacing: "0.1em", cursor: "pointer",
              transition: "all 0.2s"
            }}>{s.icon} {s.label}</button>
          ))}
        </div>

        {/* Step content */}
        <div style={{ padding: "24px", flex: 1 }}>
          <div style={{
            background: "#0f0f0f", border: `1px solid ${step.color}22`,
            padding: "20px", marginBottom: "20px"
          }}>
            <p style={{ margin: 0, fontSize: "14px", lineHeight: "1.7", color: "#aaa" }}>
              {step.desc}
            </p>
          </div>

          <div style={{ fontSize: "11px", color: "#555", letterSpacing: "0.2em", marginBottom: "14px" }}>
            CHECKBOXES
          </div>

          {step.subs.map((sub, idx) => (
            <div key={idx} onClick={() => toggleSub(ch.id, step.key, idx)} style={{
              display: "flex", alignItems: "center", gap: "14px",
              padding: "14px 16px", marginBottom: "8px",
              background: arr[idx] ? `${step.color}15` : "#0f0f0f",
              border: `1px solid ${arr[idx] ? step.color : "#1e1e1e"}`,
              cursor: "pointer", transition: "all 0.2s"
            }}>
              <div style={{
                width: "18px", height: "18px", border: `2px solid ${arr[idx] ? step.color : "#333"}`,
                background: arr[idx] ? step.color : "none", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "12px"
              }}>{arr[idx] ? "✓" : ""}</div>
              <span style={{ fontSize: "14px", color: arr[idx] ? "#f0ede6" : "#666" }}>{sub}</span>
            </div>
          ))}

          {allSubsDone && activeStep < STEPS.length - 1 && (
            <button onClick={() => setActiveStep(activeStep + 1)} style={{
              width: "100%", marginTop: "16px", padding: "14px",
              background: step.color, border: "none", color: "#0a0a0a",
              fontFamily: "inherit", fontSize: "13px", fontWeight: "bold",
              letterSpacing: "0.15em", cursor: "pointer"
            }}>NEXT STEP →</button>
          )}

          {allSubsDone && activeStep === STEPS.length - 1 && (
            <button onClick={() => { setView("home"); setRunning(false); }} style={{
              width: "100%", marginTop: "16px", padding: "14px",
              background: "#e84747", border: "none", color: "#fff",
              fontFamily: "inherit", fontSize: "13px", fontWeight: "bold",
              letterSpacing: "0.15em", cursor: "pointer"
            }}>✓ CHAPTER DONE — BACK TO HQ</button>
          )}
        </div>
      </div>
    );
  }

  // HOME VIEW
  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a0a", color: "#f0ede6",
      fontFamily: "'Courier New', monospace"
    }}>
      {/* Header */}
      <div style={{
        padding: "28px 24px 20px", borderBottom: "1px solid #111"
      }}>
        <div style={{ fontSize: "10px", color: "#444", letterSpacing: "0.3em", marginBottom: "6px" }}>
          FBISE HSSC MATH — {DAYS} DAYS OUT
        </div>
        <div style={{ fontSize: "28px", fontWeight: "bold", letterSpacing: "-0.03em", marginBottom: "16px" }}>
          3·2·1 METHOD
        </div>

        {/* Overall bar */}
        <div style={{ marginBottom: "6px", display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: "11px", color: "#555" }}>OVERALL PROGRESS</span>
          <span style={{ fontSize: "11px", color: "#e8c547" }}>{totalDone}/{chapters.length} chapters</span>
        </div>
        <div style={{ height: "4px", background: "#1a1a1a", borderRadius: "2px" }}>
          <div style={{
            height: "100%", width: `${pct}%`, background: "#e8c547",
            borderRadius: "2px", transition: "width 0.4s"
          }} />
        </div>
      </div>

      {/* Method legend */}
      <div style={{
        display: "flex", gap: "0", borderBottom: "1px solid #111"
      }}>
        {STEPS.map((s) => (
          <div key={s.key} style={{
            flex: 1, padding: "12px 8px", textAlign: "center",
            borderRight: "1px solid #111"
          }}>
            <div style={{ fontSize: "16px" }}>{s.icon}</div>
            <div style={{ fontSize: "10px", color: s.color, letterSpacing: "0.1em", marginTop: "2px" }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Chapter list */}
      <div style={{ padding: "16px 16px" }}>
        {["Calculus", "Algebra", "Geometry", "Trig", "Stats"].map((group) => {
          const groupChaps = chapters.filter((c) => c.group === group);
          if (!groupChaps.length) return null;
          return (
            <div key={group} style={{ marginBottom: "20px" }}>
              <div style={{
                fontSize: "10px", color: "#444", letterSpacing: "0.25em",
                marginBottom: "8px", paddingLeft: "4px"
              }}>{group.toUpperCase()}</div>
              {groupChaps.map((ch) => {
                const done = chapterDone(ch);
                const readDone = stepProgress(ch, 0);
                const teachDone = stepProgress(ch, 1);
                const writeDone = stepProgress(ch, 2);

                return (
                  <div key={ch.id} style={{
                    background: done ? "#0f1a0f" : "#0d0d0d",
                    border: `1px solid ${done ? "#2a4a2a" : "#1a1a1a"}`,
                    marginBottom: "6px", padding: "14px 16px",
                    display: "flex", alignItems: "center", justifyContent: "space-between"
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                        <span style={{ fontSize: "10px" }}>{ch.priority.split(" ")[0]}</span>
                        <span style={{ fontSize: "14px", color: done ? "#6db86d" : "#f0ede6" }}>
                          {done ? "✓ " : ""}{ch.name}
                        </span>
                      </div>
                      {/* Mini step indicators */}
                      <div style={{ display: "flex", gap: "6px" }}>
                        {[
                          { label: "3R", done: readDone, total: 3, color: "#e8c547" },
                          { label: "2T", done: teachDone, total: 2, color: "#e87d47" },
                          { label: "1W", done: writeDone, total: 1, color: "#e84747" },
                        ].map((s) => (
                          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: "3px" }}>
                            {Array.from({ length: s.total }).map((_, i) => (
                              <div key={i} style={{
                                width: "8px", height: "8px",
                                background: i < s.done ? s.color : "#222",
                                borderRadius: "1px"
                              }} />
                            ))}
                            <span style={{ fontSize: "9px", color: "#444", marginLeft: "1px" }}>{s.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {!done && (
                      <button onClick={() => startSession(ch)} style={{
                        background: "none", border: "1px solid #2a2a2a",
                        color: "#888", padding: "8px 14px", cursor: "pointer",
                        fontFamily: "inherit", fontSize: "11px", letterSpacing: "0.1em",
                        marginLeft: "12px", flexShrink: 0,
                        transition: "all 0.15s"
                      }}
                        onMouseEnter={(e) => { e.target.style.borderColor = "#e8c547"; e.target.style.color = "#e8c547"; }}
                        onMouseLeave={(e) => { e.target.style.borderColor = "#2a2a2a"; e.target.style.color = "#888"; }}
                      >START →</button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{
        padding: "16px 24px", borderTop: "1px solid #111",
        fontSize: "10px", color: "#333", textAlign: "center", letterSpacing: "0.15em"
      }}>
        READ × 3 → TEACH × 2 → WRITE × 1 — NO SHORTCUTS
      </div>
    </div>
  );
}
