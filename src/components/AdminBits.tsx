export const inputCls = "mt-1.5 w-full rounded-lg border border-line bg-white px-4 h-12 text-base";
export const areaCls = "mt-1.5 w-full rounded-lg border border-line bg-white px-4 py-3 text-base";
export function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <div><label className="text-sm font-medium">{label}{children}</label>{hint && <p className="mt-1 text-xs text-slate-soft">{hint}</p>}</div>;
}
export function Notice({ saved, err }: { saved?: string; err?: string }) {
  if (err) return <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>;
  if (saved) return <p className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{saved === "1" ? "Saved. The website is updated." : saved}</p>;
  return null;
}
