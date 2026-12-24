import { requireAdmin } from "@/lib/admin";
import { listCategories } from "@/lib/cats";
import { UpdateForm } from "@/components/UpdateForm";
export default async function New() {
  const { db } = await requireAdmin();
  const cats = await listCategories(db);
  return (<div className="mx-auto max-w-4xl"><h1 className="mb-6 font-display text-3xl font-semibold">Add New Update</h1><UpdateForm cats={cats} /></div>);
}
