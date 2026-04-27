import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AuthContext } from "../state/AuthContext.jsx";

function getInitialTheme() {
  const saved = localStorage.getItem("serenity_theme");
  if (saved === "light" || saved === "dark") return saved;
  return "dark";
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    localStorage.setItem("serenity_theme", theme);
  }, [theme]);

  useEffect(() => {
    // Quick theme switch without Tailwind "dark" mode.
    if (theme === "light") {
      document.body.className = "light-theme bg-slate-50 text-[#0f2a60]";
      document.body.style.transition = "background-color 200ms ease, color 200ms ease";
    } else {
      document.body.className = "dark-theme bg-[#0F172A] text-slate-100";
      document.body.style.transition = "background-color 200ms ease, color 200ms ease";
    }
  }, [theme]);

  const navItems = useMemo(
    () => [
      { to: "/dashboard", label: "Dashboard", show: isAuthenticated },
      { to: "/chat", label: "AI Chat", show: isAuthenticated },
      { to: "/moods", label: "Mood Tracker", show: isAuthenticated },
      { to: "/games", label: "Mood Boost", show: isAuthenticated },
      { to: "/support", label: "Support", show: isAuthenticated },
    ],
    [isAuthenticated]
  );

  function toggleTheme() {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }

  return (
    <header className="sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-3 shadow-glow">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-semibold tracking-tight">
              <span className="text-xl">SERENITY</span>
            </Link>
          </div>

          <nav className="hidden items-center gap-6 md:flex">
            {navItems
              .filter((x) => x.show)
              .map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link key={item.to} to={item.to} className="relative text-sm text-slate-200/90">
                    {active && (
                      <motion.span
                        layoutId="navActive"
                        className="absolute -bottom-2 left-0 right-0 mx-auto h-0.5 w-full rounded-full bg-indigo-400"
                      />
                    )}
                    <span className="px-1">{item.label}</span>
                  </Link>
                );
              })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="hidden rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200/90 hover:bg-white/10 md:block"
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="hidden text-xs text-slate-300 sm:block">
                  {user?.anonymous ? "Anonymous" : user?.name}
                </div>
                <button
                  className="rounded-xl bg-indigo-500/90 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-500"
                  onClick={() => {
                    logout();
                    navigate("/auth");
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="rounded-xl bg-indigo-500/90 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-500"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

