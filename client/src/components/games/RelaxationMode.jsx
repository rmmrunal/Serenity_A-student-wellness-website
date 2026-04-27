import React, { useEffect, useRef, useState } from "react";

const MODES = [
  { id: "rain", label: "Rain", freq: 196 },
  { id: "ocean", label: "Ocean", freq: 174 },
  { id: "piano", label: "Piano Tone", freq: 261.63 },
];

export default function RelaxationMode({ onSessionComplete }) {
  const [active, setActive] = useState(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const audioRef = useRef(null);

  function stopSound() {
    if (!audioRef.current) return;
    audioRef.current.osc.stop();
    audioRef.current.gain.disconnect();
    audioRef.current.osc.disconnect();
    audioRef.current.ctx.close();
    audioRef.current = null;
    setActive(null);
  }

  function startSound(mode) {
    stopSound();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = mode.id === "piano" ? "sine" : "triangle";
    osc.frequency.value = mode.freq;
    gain.gain.value = 0.025;

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    audioRef.current = { ctx, osc, gain };
    setActive(mode.id);
  }

  function completeSession() {
    const duration = Math.max(10, Math.floor((Date.now() - startedAt) / 1000));
    onSessionComplete("music", duration);
    setStartedAt(Date.now());
    stopSound();
  }

  useEffect(() => {
    return () => {
      if (!audioRef.current) return;
      audioRef.current.osc.stop();
      audioRef.current.gain.disconnect();
      audioRef.current.osc.disconnect();
      audioRef.current.ctx.close();
      audioRef.current = null;
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            onClick={() => startSound(mode)}
            className={[
              "rounded-xl border px-3 py-2 text-xs",
              active === mode.id
                ? "border-emerald-300/40 bg-emerald-400/15 text-emerald-100"
                : "border-white/10 bg-white/5 text-slate-100 hover:bg-white/10",
            ].join(" ")}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div className="text-xs text-slate-300">
        Lightweight ambient tones to aid relaxation. Keep volume low and breathe naturally.
      </div>

      <div className="flex gap-2">
        <button
          onClick={stopSound}
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 hover:bg-white/10"
        >
          Stop Audio
        </button>
        <button
          onClick={completeSession}
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
        >
          End Relaxation Session
        </button>
      </div>
    </div>
  );
}
