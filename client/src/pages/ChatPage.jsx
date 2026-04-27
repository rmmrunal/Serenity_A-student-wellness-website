import React, { useContext, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { api } from "../lib/api";
import GlassCard from "../components/GlassCard.jsx";
import { AuthContext } from "../state/AuthContext.jsx";

function Bubble({ role, children }) {
  const isUser = role === "user";
  return (
    <div className={isUser ? "flex justify-end" : "flex justify-start"}>
      <div
        className={[
          "max-w-[85%] rounded-2xl border px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "border-indigo-400/30 bg-indigo-500/15 text-slate-100"
            : "border-white/10 bg-white/5 text-slate-200/90",
        ].join(" ")}
      >
        {children}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const { token } = useContext(AuthContext);

  const [anonymousChat, setAnonymousChat] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi. I’m here with you. Share what’s on your mind, and we can take it one step at a time. (No medical advice.)",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const listRef = useRef(null);

  const recentHistory = useMemo(() => messages.slice(-12), [messages]);

  function scrollToBottom() {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setBusy(true);
    setInput("");

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);

    try {
      const res = await api.post(
        "/api/chat",
        { message: text, history: recentHistory },
        {
          headers: anonymousChat
            ? {
                // Explicitly omit auth header for anonymous mode.
                Authorization: "",
              }
            : token
              ? undefined
              : { Authorization: "" },
        }
      );

      const reply = res.data?.response;
      setMessages((cur) => [...cur, { role: "assistant", content: reply }]);
      toast.success("AI response ready");
      setTimeout(scrollToBottom, 50);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Chat failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">AI Emotional Support Chat</h1>
          <p className="mt-1 text-sm text-slate-200/90">
            A calm, supportive assistant for students. Avoid medical advice; focus on feelings, coping, and support.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200/90">
            <input
              type="checkbox"
              checked={anonymousChat}
              onChange={(e) => setAnonymousChat(e.target.checked)}
            />
            Anonymous chat
          </label>
          <button
            onClick={() => {
              setMessages([
                {
                  role: "assistant",
                  content:
                    "Hi. I’m here with you. Share what’s on your mind, and we can take it one step at a time. (No medical advice.)",
                },
              ]);
              setInput("");
              setTimeout(scrollToBottom, 50);
            }}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-6">
        <GlassCard>
          <div className="flex h-[62vh] flex-col">
            <div ref={listRef} className="flex-1 overflow-auto pr-2">
              <div className="space-y-3">
                {messages.map((m, idx) => (
                  <motion.div
                    key={`${m.role}-${idx}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Bubble role={m.role}>{m.content}</Bubble>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-end gap-3">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type how you're feeling..."
                  className="chat-placeholder-shadow h-12 flex-1 resize-none rounded-xl border border-white/10 bg-white/0 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                />
                <button
                  onClick={send}
                  disabled={busy || !input.trim()}
                  className="rounded-2xl bg-indigo-500/95 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {busy ? "Sending..." : "Send"}
                </button>
              </div>
              <div className="mt-2 text-xs text-slate-300">
                Tip: Press `Enter` to send, `Shift+Enter` for a new line.
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </main>
  );
}

