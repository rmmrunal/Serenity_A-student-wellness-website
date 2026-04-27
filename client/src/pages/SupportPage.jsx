import React, { useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { api } from "../lib/api";
import GlassCard from "../components/GlassCard.jsx";
import { AuthContext } from "../state/AuthContext.jsx";

function formatDateTimeLocal(d) {
  const dt = new Date(d);
  return dt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function SupportPage() {
  const { user } = useContext(AuthContext);
  const [counselors, setCounselors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState("");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);

  const [peerMessages, setPeerMessages] = useState([
    { role: "system", content: "Peer support is for connection. Be kind and supportive." },
  ]);
  const [peerInput, setPeerInput] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await api.get("/api/counselors");
        setCounselors(data);
        if (!selected && data?.[0]?.name) setSelected(data[0].name);
      } catch (e) {
        toast.error(e?.response?.data?.message || "Failed to load counselors");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const available = useMemo(() => counselors.filter((c) => c.available), [counselors]);

  async function book() {
    if (busy) return;
    if (!selected) return toast.error("Select a counselor");
    if (!date) return toast.error("Select a date/time");

    setBusy(true);
    try {
      const { data } = await api.post("/api/book-session", { counselorName: selected, date });
      toast.success("Session booked");

      const existing = (() => {
        try {
          return JSON.parse(localStorage.getItem("serenity_sessions") || "[]");
        } catch {
          return [];
        }
      })();

      const nextSessions = [data, ...existing].slice(0, 20);
      localStorage.setItem("serenity_sessions", JSON.stringify(nextSessions));

      setDate("");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Booking failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Support</h1>
          <p className="mt-1 text-sm text-slate-200/90">
            Find counselors and book sessions. You can also chat with peers for gentle support.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/90">
          {user?.anonymous ? "Anonymous account" : `Signed in as ${user?.name}`}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-indigo-200">Counselors</div>
              <div className="mt-1 text-sm text-slate-200/90">Choose someone aligned with your needs.</div>
            </div>
          </div>

          {loading ? (
            <div className="mt-6 text-sm text-slate-300">Loading counselors...</div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {available.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setSelected(c.name)}
                  className={[
                    "rounded-2xl border px-4 py-4 text-left transition",
                    selected === c.name
                      ? "border-indigo-400/60 bg-indigo-500/15"
                      : "border-white/10 bg-white/5 hover:bg-white/10",
                  ].join(" ")}
                >
                  <div className="text-sm font-semibold">{c.name}</div>
                  <div className="mt-1 text-xs text-slate-200/90">{c.specialization}</div>
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold text-indigo-200">Book a Session</div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <label className="block">
                <div className="mb-1 text-sm text-slate-200/90">Counselor</div>
                <select
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
                >
                  {available.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <div className="mb-1 text-sm text-slate-200/90">Date & Time</div>
                <input
                  type="datetime-local"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
                />
              </label>
            </div>
            <div className="mt-4 flex items-center justify-end">
              <button
                onClick={book}
                disabled={busy}
                className="rounded-2xl bg-indigo-500/95 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
              >
                {busy ? "Booking..." : "Book Session"}
              </button>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-semibold text-indigo-200">Peer Support (Optional)</div>
          <div className="mt-1 text-sm text-slate-200/90">A simple local chat for encouragement.</div>

          <div className="mt-4 max-h-[42vh] overflow-auto pr-2">
            <div className="space-y-3">
              {peerMessages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <div
                    className={[
                      "rounded-2xl border px-3 py-2 text-sm leading-relaxed",
                      m.role === "user"
                        ? "border-indigo-400/30 bg-indigo-500/15 text-slate-100"
                        : "border-white/10 bg-white/5 text-slate-200/90",
                    ].join(" ")}
                  >
                    <div className="text-xs opacity-80">{m.role === "user" ? "You" : "System"}</div>
                    {m.content}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3">
            <textarea
              value={peerInput}
              onChange={(e) => setPeerInput(e.target.value)}
              placeholder="Share something kind or ask for support..."
              className="h-12 w-full resize-none rounded-xl border border-white/10 bg-white/0 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  const text = peerInput.trim();
                  if (!text) return;
                  setPeerMessages((cur) => [...cur, { role: "user", content: text }]);
                  setPeerInput("");
                }
              }}
            />
            <div className="mt-2 flex justify-end">
              <button
                onClick={() => {
                  const text = peerInput.trim();
                  if (!text) return toast.error("Write a message first");
                  setPeerMessages((cur) => [...cur, { role: "user", content: text }]);
                  setPeerInput("");
                }}
                className="rounded-xl bg-indigo-500/95 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Send
              </button>
            </div>
          </div>
        </GlassCard>
      </div>
    </main>
  );
}

