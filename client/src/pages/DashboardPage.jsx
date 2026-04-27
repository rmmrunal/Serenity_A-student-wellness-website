import React, { useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../lib/api";
import GlassCard from "../components/GlassCard.jsx";
import MoodGraph from "../components/MoodGraph.jsx";
import { AuthContext } from "../state/AuthContext.jsx";
import { Link } from "react-router-dom";
import AssessmentQuizModal from "../components/AssessmentQuizModal.jsx";

const moodScore = { happy: 3, neutral: 2, sad: 1, angry: 0 };

export default function DashboardPage() {
  const { user } = useContext(AuthContext);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assessmentHistory, setAssessmentHistory] = useState([]);
  const [quizOpen, setQuizOpen] = useState(false);
  const [recommendedGames, setRecommendedGames] = useState([]);

  const last7 = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    const filtered = (history || []).filter((h) => {
      const dt = new Date(h.date);
      dt.setHours(0, 0, 0, 0);
      return dt >= start;
    });
    return filtered;
  }, [history]);

  const weeklyAvg = useMemo(() => {
    const scores = last7.map((x) => moodScore[x.mood]).filter((n) => typeof n === "number");
    if (!scores.length) return null;
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }, [last7]);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get("/api/mood/history");
        setHistory(data);
        const latestMood = data?.[0]?.mood;
        const { data: gameSuggestions } = await api.get("/api/games/list", {
          params: { mood: latestMood || undefined },
        });
        setRecommendedGames(gameSuggestions?.recommendedTypes || []);

        const { data: assessments } = await api.get("/api/assessment/history");
        setAssessmentHistory(assessments);
      } catch (e) {
        toast.error(e?.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const storedSessions = useMemo(() => {
    try {
      const raw = localStorage.getItem("serenity_sessions");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [history]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-200/90">
            Welcome{user?.anonymous ? "" : `, ${user?.name}`}. Your wellness journey is yours.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/90">
          {weeklyAvg === null ? (
            <span>No weekly mood data yet.</span>
          ) : (
            <span>
              Weekly mood average: <span className="font-semibold text-indigo-200">{weeklyAvg.toFixed(2)}</span>
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-indigo-200">Mood Analytics</div>
              <div className="mt-1 text-sm text-slate-200/90">Last 7 days at a glance.</div>
            </div>
            <Link
              to="/moods"
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-white/10"
            >
              Open Tracker
            </Link>
          </div>
          {loading ? (
            <div className="mt-6 text-sm text-slate-300">Loading...</div>
          ) : (
            <div className="mt-4">
              <MoodGraph history={history} days={7} />
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-semibold text-indigo-200">Quick Actions</div>
          <div className="mt-3 grid gap-3">
            <Link
              to="/chat"
              className="rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold shadow-lg shadow-black/10 transition hover:bg-white/10 hover:shadow-xl"
            >
              Talk to AI Support
            </Link>
            <Link
              to="/support"
              className="rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold shadow-lg shadow-black/10 transition hover:bg-white/10 hover:shadow-xl"
            >
              Book Counselor Session
            </Link>
            <Link
              to={`/games${history?.[0]?.mood ? `?mood=${history[0].mood}` : ""}`}
              className="rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold shadow-lg shadow-black/10 transition hover:bg-white/10 hover:shadow-xl"
            >
              Mood Boost Games
            </Link>
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-xs text-slate-300">Mood-based recommendation</div>
            <div className="mt-1 text-sm text-indigo-100">
              {recommendedGames.length
                ? `Try ${recommendedGames.join(" + ")} for a gentle reset.`
                : "Open Mood Boost Games for calming activities."}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold text-indigo-200">Self-Assessment</div>
            <div className="mt-1 text-sm text-slate-200/90">
              A quick reflection quiz to help you notice stress and wellbeing patterns.
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <button
                onClick={() => setQuizOpen(true)}
                className="rounded-2xl bg-indigo-500/95 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Take Self-Assessment
              </button>

              {assessmentHistory.length > 0 ? (
                <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <div className="text-xs text-slate-300">Latest Result</div>
                  <div className="mt-1 text-sm font-semibold text-indigo-200">
                    {assessmentHistory[0].category} - {assessmentHistory[0].score} / 30
                  </div>
                  <div className="mt-1 text-xs text-slate-200/90">
                    {new Date(assessmentHistory[0].date).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/90">
                  No assessment saved yet.
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 text-sm font-semibold text-indigo-200">Recent Bookings</div>
          <div className="mt-2 space-y-2">
            {storedSessions.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/90">
                No bookings yet. Book a session when you need extra support.
              </div>
            ) : (
              storedSessions.slice(0, 4).map((s) => (
                <div key={s.id} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <div className="text-sm font-semibold">{s.counselorName}</div>
                  <div className="mt-1 text-xs text-slate-200/90">
                    {new Date(s.date).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                  </div>
                  <div className="mt-1 text-xs text-indigo-200">{s.status}</div>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>

      <AssessmentQuizModal
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        onSaved={async () => {
          try {
            const { data } = await api.get("/api/assessment/history");
            setAssessmentHistory(data);
          } catch (e) {
            toast.error(e?.response?.data?.message || "Failed to refresh assessments");
          }
        }}
      />
    </main>
  );
}

