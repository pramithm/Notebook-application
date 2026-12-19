"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      title={dark ? "Light mode" : "Dark mode"}
      className="rounded-full p-2 text-xl hover:bg-stone-200 dark:hover:bg-stone-800 transition"
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
