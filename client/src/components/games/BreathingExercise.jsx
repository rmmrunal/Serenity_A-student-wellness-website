import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

const PATTERNS = {
  "4-4-4": [
    { label: "Inhale", seconds: 4 },
    { label: "Hold", seconds: 4 },
    { label: "Exhale", seconds: 4 },
  ],
  "4-7-8": [
    { label: "Inhale", seconds: 4 },
    { label: "Hold", seconds: 7 },
    { label: "Exhale", seconds: 8 },
  ],
};

export default function BreathingExercise({ onSessionComplete }) {
  const [patternKey, setPatternKey] = useState("4-4-4");
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [countdown, setCountdown] = useState(PATTERNS["4-4-4"][0].seconds);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const pattern = useMemo(() => PATTERNS[patternKey], [patternKey]);
  const phase = pattern[phaseIndex];

  useEffect(() => {
    setPhaseIndex(0);
    setCountdown(PATTERNS[patternKey][0].seconds);
  }, [patternKey]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIndex((idx) => (idx + 1) % pattern.length);
        return pattern[(phaseIndex + 1) % pattern.length].seconds;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pattern, phaseIndex]);

  function completeSession() {
    const duration = Math.max(10, Math.floor((Date.now() - startedAt) / 1000));
    onSessionComplete("breathing", duration);
    setStartedAt(Date.now());
  }

  const scale =
    phase.label === "Inhale" ? 1.28 : phase.label === "Hold" ? 1.28 : 0.9;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-200/90">Pattern</div>
        <select
          value={patternKey}
          onChange={(e) => setPatternKey(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs outline-none"
        >
          <option value="4-4-4">4-4-4 Calm</option>
          <option value="4-7-8">4-7-8 Deep Relax</option>
        </select>
      </div>

      <div className="flex items-center justify-center py-2">
        <motion.div
          key={phase.label}
          animate={{ scale }}
          transition={{ duration: phase.seconds, ease: "easeInOut" }}
          className="flex h-36 w-36 items-center justify-center rounded-full border border-cyan-200/30 bg-gradient-to-br from-cyan-400/20 via-indigo-400/20 to-violet-400/20"
        >
          <div className="text-center">
            <div className="text-lg font-semibold text-cyan-100">{phase.label}</div>
            <div className="text-sm text-slate-200/90">{countdown}s</div>
          </div>
        </motion.div>
      </div>

      <button
        onClick={completeSession}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
      >
        End Breathing Session
      </button>
    </div>
  );
}
