import React, { useEffect, useMemo, useState } from "react";

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

export default function FocusTimer({ onSessionComplete }) {
  const [phase, setPhase] = useState("focus"); // focus | break
  const [remaining, setRemaining] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      setRemaining((prev) => {
        if (prev > 1) return prev - 1;
        if (phase === "focus") {
          setPhase("break");
          return BREAK_SECONDS;
        }
        setPhase("focus");
        return FOCUS_SECONDS;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, phase]);

  const total = phase === "focus" ? FOCUS_SECONDS : BREAK_SECONDS;
  const progress = useMemo(() => 1 - remaining / total, [remaining, total]);
  const ringDeg = Math.round(progress * 360);

  function formatClock(seconds) {
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function completeSession() {
    const duration = Math.max(10, Math.floor((Date.now() - startedAt) / 1000));
    onSessionComplete("focus", duration);
    setStartedAt(Date.now());
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center">
        <div
          className="relative h-36 w-36 rounded-full border border-white/10 focus-timer-ring"
          style={{
            background: `conic-gradient(var(--focus-timer-ring-color, rgba(129,140,248,0.9)) ${ringDeg}deg, var(--focus-timer-ring-bg, rgba(255,255,255,0.08)) 0deg)`,
          }}
        >
          <div className="absolute inset-2 flex flex-col items-center justify-center rounded-full bg-[#0F172A] focus-timer-inner">
            <div className="text-xs text-slate-300">{phase === "focus" ? "Focus" : "Break"}</div>
            <div className="text-xl font-semibold text-indigo-100 focus-timer-time">{formatClock(remaining)}</div>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-300">
        Gentle Pomodoro cycle: 25 min focus + 5 min break.
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setRunning((x) => !x)}
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 hover:bg-white/10"
        >
          {running ? "Pause" : "Start"}
        </button>
        <button
          onClick={() => {
            setRunning(false);
            setPhase("focus");
            setRemaining(FOCUS_SECONDS);
            setStartedAt(Date.now());
          }}
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 hover:bg-white/10"
        >
          Reset
        </button>
      </div>

      <button
        onClick={completeSession}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
      >
        End Focus Session
      </button>
    </div>
  );
}
