"use client";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
  };
  return (
    <button type="button" onClick={toggle} aria-label="Dark / light theme" className="grid h-10 w-10 place-items-center rounded-full text-navy hover:bg-paper">
      <Moon className="theme-moon h-5 w-5" /><Sun className="theme-sun h-5 w-5" />
    </button>
  );
}
