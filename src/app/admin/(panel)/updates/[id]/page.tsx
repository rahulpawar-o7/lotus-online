import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { listCategories } from "@/lib/cats";
import { UpdateForm } from "@/components/UpdateForm";
export default async function Edit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ need?: string }> }) {
  const { id } = await params; const sp = await searchParams;
  const { db } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const cats = await listCategories(db);
  const { data } = await db.from("updates").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">Edit Update</h1>
        <Link href={`/admin/updates/${id}/preview`} className="rounded-full border border-navy px-4 py-2 text-sm font-semibold hover:bg-navy hover:text-white">Preview saved page</Link>
      </div>
      <UpdateForm u={data} cats={cats} needVerify={sp.need === "verify"} />
    </div>
  );
}
