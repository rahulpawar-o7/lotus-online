import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { listUpdates, listCategories } from "@/lib/updates";
import { UpdateList } from "@/components/UpdateList";
import { waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Government Updates", description: "Scholarships, admissions, results, admit cards and public announcements.", alternates: { canonical: "/updates" } };
export const dynamic = "force-dynamic";

const KINDS = ["scholarship", "admission", "result", "exam", "admit_card", "form", "tender", "announcement", "business", "article"];

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; level?: string; category?: string; status?: string; sort?: string }> }) {
  const f = await searchParams;
  const lang = await getLang();
  const [rows, cats] = await Promise.all([listUpdates(KINDS, f), listCategories(KINDS)]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">{lang === "hi" ? "सरकारी अपडेट" : "Government Updates"}</h1>
      <p className="mt-2 mb-8 max-w-2xl text-slate-soft">
        {lang === "hi"
          ? "छात्रवृत्ति, प्रवेश, परिणाम, प्रवेश-पत्र और सार्वजनिक घोषणाएं।"
          : "Scholarships, admissions, results, admit cards and public announcements."}
      </p>
      <UpdateList rows={rows} base="/updates" lang={lang} f={f} cats={cats} showLevel={false} wa={waLink("Hello, I need help with: Government Updates")} />
    </div>
  );
}
