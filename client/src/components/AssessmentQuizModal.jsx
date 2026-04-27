import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { api } from "../lib/api";

const QUESTIONS = [
  "Over the past 2 weeks, how often have you felt overwhelmed by stress?",
  "Over the past 2 weeks, how often have you struggled to relax or unwind?",
  "Over the past 2 weeks, how often have you felt anxious or on edge?",
  "Over the past 2 weeks, how often have you had difficulty concentrating because of worry?",
  "Over the past 2 weeks, how often have you felt tense or restless?",
  "Over the past 2 weeks, how often have your mood or thoughts affected your sleep?",
  "Over the past 2 weeks, how often have you felt that things are piling up?",
  "Over the past 2 weeks, how often have you felt emotionally drained?",
  "Over the past 2 weeks, how often have you felt hopeful about managing challenges?",
  "Over the past 2 weeks, how often have you felt connected or supported by others?",
];

const ANSWERS = [
  { label: "Not at all", value: 0 },
  { label: "Several days", value: 1 },
  { label: "More than half the days", value: 2 },
  { label: "Nearly every day", value: 3 },
];

function interpretScore(score, category) {
  // Simple rubric; not medical diagnosis.
  if (score <= 9) return { title: "Low impact", desc: "You seem to be managing okay. Keep using small coping habits." };
  if (score <= 19) return { title: "Moderate impact", desc: "Consider support and gentle routines (breathing, journaling, talking)." };
  return { title: "High impact", desc: "It may help to reach out for more support. You deserve care and patience." };
}

export default function AssessmentQuizModal({ open, onClose, onSaved }) {
  const [category, setCategory] = useState("stress"); // stress | anxiety | wellbeing
  const [answers, setAnswers] = useState(() => QUESTIONS.map(() => 0));
  const [busy, setBusy] = useState(false);

  const score = useMemo(() => answers.reduce((a, b) => a + b, 0), [answers]);
  const result = useMemo(() => interpretScore(score, category), [score, category]);

  function reset() {
    setCategory("stress");
    setAnswers(QUESTIONS.map(() => 0));
  }

  async function submit() {
    if (busy) return;
    setBusy(true);
    try {
      const payload = { category, score };
      await api.post("/api/assessment/submit", payload);
      toast.success("Assessment saved");
      onSaved?.();
      onClose?.();
      reset();
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to save assessment");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <motion.div
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-[#0F172A] shadow-glow"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <div className="text-sm font-semibold text-indigo-200">Self-Assessment Quiz</div>
                <div className="text-sm text-slate-200/90">A quick check-in for reflections. Not medical advice.</div>
              </div>
              <button
                onClick={() => {
                  onClose?.();
                  reset();
                }}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
              >
                Close
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto px-5 py-5">
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label className="text-sm font-semibold text-indigo-200">Focus category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
                >
                  <option value="stress">Stress</option>
                  <option value="anxiety">Anxiety</option>
                  <option value="wellbeing">Wellbeing</option>
                </select>
              </div>

              <div className="space-y-4">
                {QUESTIONS.map((q, idx) => (
                  <div key={q} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-sm font-semibold text-slate-100">{idx + 1}. {q}</div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {ANSWERS.map((a) => (
                        <button
                          key={a.value}
                          type="button"
                          onClick={() => {
                            setAnswers((cur) => cur.map((v, i) => (i === idx ? a.value : v)));
                          }}
                          className={[
                            "rounded-xl border px-3 py-2 text-left text-sm",
                            answers[idx] === a.value
                              ? "border-indigo-400/60 bg-indigo-500/15 text-indigo-200"
                              : "border-white/10 bg-white/5 text-slate-200/90 hover:bg-white/10",
                          ].join(" ")}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 px-5 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-indigo-200">
                    Your score: {score} / 30
                  </div>
                  <div className="mt-1 text-sm text-slate-200/90">
                    {result.title} - {result.desc}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => reset()}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
                    disabled={busy}
                  >
                    Reset
                  </button>
                  <button
                    onClick={submit}
                    disabled={busy}
                    className="rounded-2xl bg-indigo-500/95 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                  >
                    {busy ? "Saving..." : "Save Result"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

