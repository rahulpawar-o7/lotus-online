import type { Metadata } from "next";
import { getLang } from "@/lib/lang";
import { listUpdates, listCategories } from "@/lib/updates";
import { UpdateList } from "@/components/UpdateList";
import { waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Government Schemes", description: "Central and Madhya Pradesh schemes with eligibility, documents and dates.", alternates: { canonical: "/schemes" } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; level?: string; category?: string; status?: string; sort?: string }> }) {
  const f = await searchParams;
  const lang = await getLang();
  const [rows, cats] = await Promise.all([listUpdates(["scheme"], f), listCategories("scheme")]);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">{lang === "hi" ? "सरकारी योजनाएं" : "Government Schemes"}</h1>
      <p className="mt-2 mb-8 max-w-2xl text-slate-soft">
        {lang === "hi"
          ? "केंद्र और मध्यप्रदेश सरकार की योजनाएं — पात्रता, दस्तावेज़ और तिथियों के साथ।"
          : "Central and Madhya Pradesh schemes with eligibility, documents and dates."}
      </p>
      <UpdateList rows={rows} base="/schemes" lang={lang} f={f} cats={cats} showLevel={true} wa={waLink("Hello, I need help with: Government Schemes")} />
    </div>
  );
}
