import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import GlassCard from "../components/GlassCard.jsx";

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-10">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-4xl font-semibold tracking-tight md:text-5xl"
          >
            SERENITY
            <span className="block text-indigo-300/90">AI-enabled student mental wellness</span>
          </motion.h1>
          <p className="mt-4 text-slate-200/90">
            Track your mood, talk to a supportive AI assistant, and book sessions with counselors. Calm,
            privacy-first, and built for students.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/auth"
              className="rounded-2xl bg-indigo-500/95 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Get Started
            </Link>
            <Link
              to="/games"
              className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 hover:bg-white/10"
            >
              Explore Features
            </Link>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <GlassCard className="h-full">
            <div className="space-y-4">
              <div className="text-sm text-slate-300">Today</div>
              <div className="text-2xl font-semibold">How are you feeling?</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="text-xs text-slate-300">Mood</div>
                  <div className="mt-1 font-semibold text-indigo-200">Neutral</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="text-xs text-slate-300">AI Support</div>
                  <div className="mt-1 font-semibold text-indigo-200">Available</div>
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs text-slate-300">Tip</div>
                <div className="mt-1 text-sm text-slate-100">
                  Take one slow breath. You do not have to fix everything right now.
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </section>

      <section id="features" className="mt-14">
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Everything you need</h2>
          <p className="mt-2 text-slate-200/90">Simple tools that help you notice, reflect, and seek support.</p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <GlassCard>
            <div className="text-sm font-semibold text-indigo-200">AI emotional support</div>
            <p className="mt-2 text-sm text-slate-200/90">
              Empathetic, non-judgmental responses that avoid medical advice.
            </p>
          </GlassCard>
          <GlassCard>
            <div className="text-sm font-semibold text-indigo-200">Mood tracking</div>
            <p className="mt-2 text-sm text-slate-200/90">
              Log daily moods and visualize patterns across the week.
            </p>
          </GlassCard>
          <GlassCard>
            <div className="text-sm font-semibold text-indigo-200">Counselor sessions</div>
            <p className="mt-2 text-sm text-slate-200/90">
              Browse counselors and book sessions with a straightforward form.
            </p>
          </GlassCard>
        </div>
      </section>
    </main>
  );
}

