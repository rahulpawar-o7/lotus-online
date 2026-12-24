"use client";
import { useRouter } from "next/navigation";
export function LangSwitch({ lang }: { lang: "en" | "hi" }) {
  const router = useRouter();
  const set = (l: string) => {
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };
  const base = "px-2.5 py-1 text-xs font-semibold rounded-full transition-colors";
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white p-0.5" role="group" aria-label="Language">
      <button onClick={() => set("en")} aria-pressed={lang === "en"} className={`${base} ${lang === "en" ? "bg-navy text-white" : "text-slate-soft"}`}>EN</button>
      <button onClick={() => set("hi")} aria-pressed={lang === "hi"} className={`${base} ${lang === "hi" ? "bg-navy text-white" : "text-slate-soft"}`}>हिं</button>
    </div>
  );
}
