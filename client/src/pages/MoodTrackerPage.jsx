import React, { useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import GlassCard from "../components/GlassCard.jsx";
import MoodGraph from "../components/MoodGraph.jsx";
import { Link } from "react-router-dom";

const MOODS = [
  { id: "happy", label: "Happy", color: "bg-emerald-500/20 border-emerald-400/30" },
  { id: "neutral", label: "Neutral", color: "bg-indigo-500/15 border-indigo-400/30" },
  { id: "sad", label: "Sad", color: "bg-sky-500/15 border-sky-400/30" },
  { id: "angry", label: "Angry", color: "bg-rose-500/15 border-rose-400/30" },
];

const moodScore = { happy: 3, neutral: 2, sad: 1, angry: 0 };

function todayISODate() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function MoodTrackerPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [suggestedGames, setSuggestedGames] = useState([]);

  const weekStats = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const last7 = (history || []).filter((h) => {
      const dt = new Date(h.date);
      dt.setHours(0, 0, 0, 0);
      return dt >= start;
    });
    const scores = last7.map((x) => moodScore[x.mood]).filter((n) => typeof n === "number");
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
    return { last7Count: last7.length, avg };
  }, [history]);

  async function loadHistory() {
    setLoading(true);
    try {
      const { data } = await api.get("/api/mood/history");
      setHistory(data);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load mood history");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function saveMood(mood) {
    if (saving) return;
    setSaving(true);
    try {
      await api.post("/api/mood", { mood, date: todayISODate() });
      const { data: suggestions } = await api.get("/api/games/list", { params: { mood } });
      setSuggestedGames(suggestions?.recommendedTypes || []);
      toast.success("Mood saved");
      await loadHistory();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to save mood");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Mood Tracker</h1>
          <p className="mt-1 text-sm text-slate-200/90">
            Track daily moods and visualize your week. Small check-ins can make a big difference.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/90">
          {weekStats.avg === null ? (
            <span>Log your first mood to see weekly trends.</span>
          ) : (
            <span>
              Last 7 days: <span className="font-semibold text-indigo-200">{weekStats.last7Count}</span>{" "}
              check-ins, average score{" "}
              <span className="font-semibold text-indigo-200">{weekStats.avg.toFixed(2)}</span>
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-1">
          <div className="text-sm font-semibold text-indigo-200">How do you feel today?</div>
          <div className="mt-3 grid grid-cols-1 gap-3">
            {MOODS.map((m) => (
              <button
                key={m.id}
                onClick={() => saveMood(m.id)}
                disabled={saving}
                className={[
                  "rounded-2xl border px-4 py-3 text-left",
                  "bg-white/5 hover:bg-white/10",
                  m.color,
                  "disabled:opacity-60",
                ].join(" ")}
              >
                <div className="text-sm font-semibold">{m.label}</div>
                <div className="mt-1 text-xs text-slate-200/90">
                  {m.id === "happy" ? "Light and hopeful." : m.id === "neutral" ? "Steady and okay." : m.id === "sad" ? "Heavy or low." : "Irritated or overwhelmed."}
                </div>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-indigo-200">Weekly Analytics</div>
              <div className="mt-1 text-sm text-slate-200/90">Your last 7 days, visualized.</div>
            </div>
          </div>
          {loading ? (
            <div className="mt-6 text-sm text-slate-300">Loading mood data...</div>
          ) : (
            <div className="mt-4">
              <MoodGraph history={history} days={7} />
            </div>
          )}

          <div className="mt-6">
            {suggestedGames.length > 0 && (
              <div className="mb-4 rounded-xl border border-indigo-300/25 bg-indigo-400/10 px-4 py-3">
                <div className="text-xs text-slate-300">Suggested after check-in</div>
                <div className="mt-1 text-sm text-indigo-100">
                  Try {suggestedGames.join(" + ")} in the Mood Boost Zone.
                </div>
                <Link
                  to={`/games?mood=${history?.[0]?.mood || "neutral"}`}
                  className="mt-2 inline-block rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
                >
                  Open Mood Boost Games
                </Link>
              </div>
            )}
            <div className="text-sm font-semibold text-indigo-200">Recent Entries</div>
            <div className="mt-2 space-y-2">
              {(history || []).slice(0, 10).map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2">
                  <div className="text-sm text-slate-200/90">
                    {new Date(h.date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                  </div>
                  <div className="text-sm font-semibold text-indigo-200">{h.mood}</div>
                </div>
              ))}
              {(!history || history.length === 0) && (
                <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/90">
                  No mood entries yet. Choose a mood above to get started.
                </div>
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </main>
  );
}

