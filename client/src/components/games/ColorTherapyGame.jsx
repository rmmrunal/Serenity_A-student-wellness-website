import React, { useState } from "react";
import { motion } from "framer-motion";

const COLORS = [
  { name: "Ocean Blue", value: "#60A5FA" },
  { name: "Mint Green", value: "#34D399" },
  { name: "Lavender", value: "#A78BFA" },
  { name: "Soft Teal", value: "#2DD4BF" },
  { name: "Sky Mist", value: "#7DD3FC" },
];

export default function ColorTherapyGame({ onSessionComplete }) {
  const [active, setActive] = useState(COLORS[0]);
  const [startedAt, setStartedAt] = useState(() => Date.now());

  function completeSession() {
    const duration = Math.max(10, Math.floor((Date.now() - startedAt) / 1000));
    onSessionComplete("color", duration);
    setStartedAt(Date.now());
  }

  return (
    <div className="space-y-4">
      <motion.div
        animate={{ backgroundColor: active.value }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        className="h-28 rounded-2xl border border-white/15"
      />

      <div className="grid grid-cols-2 gap-2">
        {COLORS.map((color) => (
          <button
            key={color.name}
            onClick={() => setActive(color)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-100 hover:bg-white/10"
          >
            {color.name}
          </button>
        ))}
      </div>

      <div className="text-xs text-slate-300">
        Tap colors that feel safe and calming. Slow transitions reduce visual stress.
      </div>

      <button
        onClick={completeSession}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
      >
        End Color Session
      </button>
    </div>
  );
}
