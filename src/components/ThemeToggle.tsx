"use client";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Dark / light theme"
      title="Switch dark / light mode"
      className="nav-icon-btn grid h-9 w-9 shrink-0 place-items-center rounded-full text-navy transition-colors hover:bg-paper"
    >
      <Moon className="theme-moon h-[18px] w-[18px]" />
      <Sun className="theme-sun h-[18px] w-[18px]" />
    </button>
  );
}
