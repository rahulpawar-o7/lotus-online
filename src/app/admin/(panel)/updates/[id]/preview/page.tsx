import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { UpdateDetail } from "@/components/UpdateDetail";
import type { UpdateFull } from "@/lib/updates";
import type { Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function PreviewUpdatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const lang: Lang = sp.lang === "hi" ? "hi" : "en";
  const { db } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await db.from("updates").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange/40 bg-orange/10 px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/admin/updates/${id}`} className="inline-flex items-center gap-1.5 font-semibold text-navy hover:text-orange">
            <ArrowLeft className="h-4 w-4" />Back to edit
          </Link>
          <span className="text-orange-700">Preview mode · Status: <b>{data.status}</b></span>
        </div>
        <div className="flex items-center gap-1.5">
          <Link href={`/admin/updates/${id}/preview?lang=en`} className={`rounded-full px-3 py-1 text-xs font-semibold ${lang === "en" ? "bg-navy text-white" : "bg-white text-navy"}`}>English</Link>
          <Link href={`/admin/updates/${id}/preview?lang=hi`} className={`rounded-full px-3 py-1 text-xs font-semibold ${lang === "hi" ? "bg-navy text-white" : "bg-white text-navy"}`}>हिंदी</Link>
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-paper">
        <UpdateDetail u={data as UpdateFull} related={[]} lang={lang} />
      </div>
    </div>
  );
}
