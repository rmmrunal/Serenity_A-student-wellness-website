import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import GlassCard from "../components/GlassCard.jsx";
import { api } from "../lib/api";
import BreathingExercise from "../components/games/BreathingExercise.jsx";
import ColorTherapyGame from "../components/games/ColorTherapyGame.jsx";
import MemoryMatchGame from "../components/games/MemoryMatchGame.jsx";
import RelaxationMode from "../components/games/RelaxationMode.jsx";
import FocusTimer from "../components/games/FocusTimer.jsx";

const MOODS = ["happy", "neutral", "sad", "angry"];

const GAME_META = {
  breathing: { emoji: "🫁", title: "Breathing Exercise", bg: "from-cyan-500/15 to-indigo-500/10" },
  color: { emoji: "🎨", title: "Color Therapy", bg: "from-emerald-500/15 to-cyan-500/10" },
  memory: { emoji: "🧩", title: "Memory Match", bg: "from-violet-500/15 to-indigo-500/10" },
  music: { emoji: "🎵", title: "Relaxation Mode", bg: "from-sky-500/15 to-violet-500/10" },
  focus: { emoji: "🧘", title: "Focus Timer", bg: "from-indigo-500/15 to-emerald-500/10" },
};

export default function GamesPage() {
  const [searchParams] = useSearchParams();
  const moodParam = searchParams.get("mood");
  const [games, setGames] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackGame, setFeedbackGame] = useState(null);
  const [moodBefore, setMoodBefore] = useState(moodParam && MOODS.includes(moodParam) ? moodParam : "neutral");
  const [moodAfter, setMoodAfter] = useState("happy");
  const [badge, setBadge] = useState(null);

  const gameOrder = useMemo(() => ["breathing", "color", "memory", "music", "focus"], []);

  useEffect(() => {
    async function loadGames() {
      setLoading(true);
      try {
        const { data } = await api.get("/api/games/list", { params: { mood: moodParam || undefined } });
        setGames(data.games || []);
        setRecommended(data.recommendedTypes || []);
      } catch (e) {
        toast.error(e?.response?.data?.message || "Failed to load game zone");
      } finally {
        setLoading(false);
      }
    }
    loadGames();
  }, [moodParam]);

  async function onSessionComplete(gameType, duration) {
    try {
      await api.post("/api/games/session", { gameType, duration });
      toast.success("Session saved. Nice work.");
      setFeedbackGame(gameType);
      setMoodAfter("happy");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Could not save game session");
    }
  }

  async function submitFeedback() {
    if (!feedbackGame) return;
    try {
      const { data } = await api.post("/api/games/feedback", {
        gameType: feedbackGame,
        moodBefore,
        moodAfter,
      });
      if (data.improvementScore > 0) {
        setBadge("Mood Improved");
        toast.success("Great to hear you feel better.");
      } else {
        setBadge("Thanks for checking in");
        toast("Thanks for sharing. Progress can be gradual.");
      }
      setFeedbackGame(null);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to save feedback");
    }
  }

  function renderGame(type) {
    if (type === "breathing") return <BreathingExercise onSessionComplete={onSessionComplete} />;
    if (type === "color") return <ColorTherapyGame onSessionComplete={onSessionComplete} />;
    if (type === "memory") return <MemoryMatchGame onSessionComplete={onSessionComplete} />;
    if (type === "music") return <RelaxationMode onSessionComplete={onSessionComplete} />;
    return <FocusTimer onSessionComplete={onSessionComplete} />;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Mood Boost Zone</h1>
          <p className="mt-1 text-sm text-slate-200/90">
            Calm interactive activities for stress relief, focus, and gentle emotional reset.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/90">
          Recommended now: {recommended.length ? recommended.join(", ") : "breathing, music"}
        </div>
      </div>

      {badge && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 inline-flex rounded-full border border-emerald-300/30 bg-emerald-400/15 px-4 py-2 text-sm font-semibold text-emerald-100"
        >
          {badge}
        </motion.div>
      )}

      {loading ? (
        <div className="mt-6 text-sm text-slate-300">Loading games...</div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {gameOrder.map((type) => {
            const meta = GAME_META[type];
            const isRecommended = recommended.includes(type);
            return (
              <GlassCard key={type} className={`bg-gradient-to-br ${meta.bg}`}>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{meta.emoji}</span>
                    <div className="text-sm font-semibold text-slate-100">{meta.title}</div>
                  </div>
                  {isRecommended && (
                    <div className="rounded-full border border-indigo-300/40 bg-indigo-400/15 px-2 py-1 text-[11px] font-semibold text-indigo-100">
                      Suggested
                    </div>
                  )}
                </div>
                {renderGame(type)}
              </GlassCard>
            );
          })}
        </div>
      )}

      {feedbackGame && (
        <GlassCard className="mt-6">
          <div className="text-sm font-semibold text-indigo-200">Post-game check-in</div>
          <div className="mt-1 text-sm text-slate-200/90">Do you feel better after this session?</div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="block">
              <div className="mb-1 text-xs text-slate-300">Mood before</div>
              <select
                value={moodBefore}
                onChange={(e) => setMoodBefore(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              >
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <div className="mb-1 text-xs text-slate-300">Mood after</div>
              <select
                value={moodAfter}
                onChange={(e) => setMoodAfter(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              >
                {MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={submitFeedback}
              className="rounded-xl bg-indigo-500/95 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Submit feedback
            </button>
            <button
              onClick={() => setFeedbackGame(null)}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200/90 hover:bg-white/10"
            >
              Skip
            </button>
          </div>
        </GlassCard>
      )}
    </main>
  );
}
