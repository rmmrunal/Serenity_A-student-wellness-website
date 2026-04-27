import React from "react";

export default function GlassCard({ children, className = "" }) {
  return (
    <div
      className={[
        "backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl shadow-glow",
        className,
      ].join(" ")}
    >
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  );
}

