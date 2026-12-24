import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { listUpdates, listCategories } from "@/lib/updates";
import { UpdateList } from "@/components/UpdateList";
import { waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Latest Vacancies", description: "Government job openings with dates, eligibility and official links.", alternates: { canonical: "/vacancies" } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; level?: string; category?: string; status?: string; sort?: string }> }) {
  const f = await searchParams;
  const lang = await getLang();
  const [rows, cats] = await Promise.all([listUpdates(["vacancy"], f), listCategories("vacancy")]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">{lang === "hi" ? "नवीनतम भर्तियां" : "Latest Vacancies"}</h1>
      <p className="mt-2 mb-8 max-w-2xl text-slate-soft">
        {lang === "hi"
          ? "सरकारी नौकरियां — तिथियों, योग्यता और आधिकारिक लिंक के साथ।"
          : "Government job openings with dates, eligibility and official links."}
      </p>
      <UpdateList rows={rows} base="/vacancies" lang={lang} f={f} cats={cats} showLevel={true} wa={waLink("Hello, I need help with: Latest Vacancies")} />
    </div>
  );
}
