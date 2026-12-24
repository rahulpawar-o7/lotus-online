import type { Lang } from "./i18n";

// Picks Hindi field when lang is "hi" and a non-empty Hindi value exists; otherwise falls back to English.
export function pickLang(lang: Lang, en: string | null | undefined, hi: string | null | undefined): string | null {
  if (lang === "hi" && hi && hi.trim()) return hi;
  return en && en.trim() ? en : (hi && hi.trim() ? hi : null);
}

export function pickLangRequired(lang: Lang, en: string, hi: string | null | undefined): string {
  return pickLang(lang, en, hi) ?? en;
}
