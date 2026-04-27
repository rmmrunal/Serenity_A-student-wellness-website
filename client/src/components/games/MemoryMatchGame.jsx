import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";

const SYMBOLS = ["leaf", "moon", "cloud", "wave"];

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function MemoryMatchGame({ onSessionComplete }) {
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [cards, setCards] = useState(() =>
    shuffle([...SYMBOLS, ...SYMBOLS]).map((value, index) => ({
      id: `${value}-${index}`,
      value,
      open: false,
      matched: false,
    }))
  );
  const [opened, setOpened] = useState([]);

  const allMatched = useMemo(() => cards.every((c) => c.matched), [cards]);

  function reset() {
    setCards(
      shuffle([...SYMBOLS, ...SYMBOLS]).map((value, index) => ({
        id: `${value}-${index}`,
        value,
        open: false,
        matched: false,
      }))
    );
    setOpened([]);
    setStartedAt(Date.now());
  }

  function reveal(cardId) {
    if (opened.length === 2) return;

    const target = cards.find((c) => c.id === cardId);
    if (!target || target.open || target.matched) return;

    const nextCards = cards.map((c) => (c.id === cardId ? { ...c, open: true } : c));
    const nextOpened = [...opened, cardId];
    setCards(nextCards);
    setOpened(nextOpened);

    if (nextOpened.length === 2) {
      const [aId, bId] = nextOpened;
      const a = nextCards.find((c) => c.id === aId);
      const b = nextCards.find((c) => c.id === bId);
      const isMatch = a.value === b.value;

      window.setTimeout(() => {
        setCards((cur) =>
          cur.map((c) => {
            if (c.id !== aId && c.id !== bId) return c;
            return isMatch ? { ...c, matched: true, open: true } : { ...c, open: false };
          })
        );
        setOpened([]);
      }, 550);
    }
  }

  function completeSession() {
    const duration = Math.max(10, Math.floor((Date.now() - startedAt) / 1000));
    onSessionComplete("memory", duration);
    reset();
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        {cards.map((card) => (
          <motion.button
            key={card.id}
            whileTap={{ scale: 0.97 }}
            onClick={() => reveal(card.id)}
            className={[
              "h-14 rounded-xl border text-xs capitalize",
              card.open || card.matched
                ? "border-indigo-300/40 bg-indigo-400/15 text-indigo-100"
                : "border-white/10 bg-white/5 text-transparent",
            ].join(" ")}
          >
            {card.value}
          </motion.button>
        ))}
      </div>

      <div className="text-xs text-slate-300">
        Gentle matching game for focus. No scores or pressure, just a mindful pause.
      </div>

      <div className="flex gap-2">
        <button
          onClick={reset}
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 hover:bg-white/10"
        >
          Reset
        </button>
        <button
          onClick={completeSession}
          className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
        >
          {allMatched ? "Complete Match Session" : "End Session"}
        </button>
      </div>
    </div>
  );
}
