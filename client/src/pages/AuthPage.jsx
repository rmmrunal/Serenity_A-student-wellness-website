import React, { useContext, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import GlassCard from "../components/GlassCard.jsx";
import { AuthContext } from "../state/AuthContext.jsx";

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="mb-1 text-sm text-slate-200/90">{label}</div>
      {children}
    </label>
  );
}

export default function AuthPage() {
  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // login | signup

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      if (mode === "login") {
        await login({ email, password });
      } else {
        if (!anonymous && !email) throw new Error("Email is required");
        if (!anonymous && password.length < 8) throw new Error("Password must be at least 8 characters");
        await register({ name, email, password, anonymous });
      }
      navigate("/dashboard");
    } catch (err) {
      const isNetworkError = !err?.response && (err?.message || "").toLowerCase().includes("network");
      toast.error(
        err?.response?.data?.message ||
          (isNetworkError
            ? "Cannot reach server. Make sure backend is running on port 5000."
            : err.message) ||
          "Authentication failed"
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h1 className="text-3xl font-semibold">Welcome to SERENITY</h1>
          <p className="text-slate-200/90">
            Log in to track your mood, get AI support, and book counselor sessions. Anonymous accounts are
            supported.
          </p>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold text-indigo-200">AI promise</div>
            <div className="mt-1 text-sm text-slate-200/90">
              The assistant is supportive and calm, and it does not give medical advice.
            </div>
          </div>
        </div>

        <GlassCard>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMode("login")}
                className={[
                  "flex-1 rounded-xl border px-3 py-2 text-sm font-semibold",
                  mode === "login" ? "border-indigo-400/50 bg-indigo-400/10 text-indigo-200" : "border-white/10 bg-white/5",
                ].join(" ")}
              >
                Login
              </button>
              <button
                onClick={() => setMode("signup")}
                className={[
                  "flex-1 rounded-xl border px-3 py-2 text-sm font-semibold",
                  mode === "signup" ? "border-indigo-400/50 bg-indigo-400/10 text-indigo-200" : "border-white/10 bg-white/5",
                ].join(" ")}
              >
                Sign Up
              </button>
            </div>

            <form className="mt-5 space-y-4" onSubmit={onSubmit}>
              {mode === "signup" && (
                <Field label="Name (optional)">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
                    placeholder="Your name"
                  />
                </Field>
              )}

              <Field label="Email">
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
                  placeholder={mode === "signup" && anonymous ? "Optional in anonymous mode" : "you@example.com"}
                  type="email"
                  autoComplete="email"
                  required={mode === "login" || !anonymous}
                />
              </Field>

              <Field label={mode === "signup" && anonymous ? "Password (optional in anonymous mode)" : "Password"}>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
                  placeholder={mode === "signup" && anonymous ? "Auto-generated securely if left blank" : "At least 8 characters"}
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required={mode === "login" || !anonymous}
                  minLength={mode === "login" || !anonymous ? 8 : 0}
                />
              </Field>

              {mode === "signup" && (
                <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                  />
                  <span className="text-sm text-slate-200/90">Anonymous account (hide personal details)</span>
                </label>
              )}

              <motion.button
                whileTap={{ scale: 0.99 }}
                disabled={busy}
                className="w-full rounded-2xl bg-indigo-500/95 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
              >
                {busy ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
              </motion.button>
            </form>
          </motion.div>
        </GlassCard>
      </div>
    </main>
  );
}

