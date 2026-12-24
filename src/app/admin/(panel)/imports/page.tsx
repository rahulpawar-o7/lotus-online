import { requireAdmin } from "@/lib/admin";
import { addSource, toggleSource, deleteSource, runNow, approveImport, rejectImport } from "@/lib/import-actions";
import { KINDS } from "@/lib/cms";
import { ConfirmButton } from "@/components/ConfirmButton";
import { F, Notice, inputCls } from "@/components/AdminBits";

export const dynamic = "force-dynamic";
export default async function Imports({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const sp = await searchParams;
  const { db, admin } = await requireAdmin();
  const owner = admin.role === "owner";
  const [{ data: sources }, { data: queue }] = await Promise.all([
    owner ? db.from("external_sources").select("*").order("created_at") : Promise.resolve({ data: [] as never[] }),
    db.from("import_logs").select("id,raw_title,source_url,fetched_at,external_sources(name)").eq("review_status", "pending").order("fetched_at", { ascending: false }).limit(50),
  ]);
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-semibold">Import Review</h1>
      <p className="mt-1 mb-5 max-w-2xl text-sm text-slate-soft">Items fetched from official feeds wait here. Approving creates a <b>draft</b> only. Nothing goes live until you verify it and press Publish.</p>
      <Notice saved={sp.saved} err={sp.err} />

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="font-display text-lg font-semibold">Waiting for review ({(queue ?? []).length})</h2>
        {(queue ?? []).length === 0 ? <p className="mt-3 text-sm text-slate-soft">Nothing waiting. Imports appear here after a source is enabled and run.</p> :
          <ul className="mt-3 divide-y divide-line">{(queue ?? []).map((q) => (
            <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0"><p className="font-medium">{q.raw_title}</p><a href={q.source_url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-xs text-orange hover:underline">{q.source_url}</a></div>
              <div className="flex gap-2">
                <form action={approveImport}><input type="hidden" name="id" value={q.id} /><button className="rounded-full bg-navy px-4 py-2 text-xs font-semibold text-white">Make draft</button></form>
                <form action={rejectImport}><input type="hidden" name="id" value={q.id} /><button className="rounded-full border border-line px-4 py-2 text-xs font-semibold">Reject</button></form>
              </div>
            </li>))}</ul>}
      </section>

      {owner && (
        <section className="mt-6 rounded-xl border border-line bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Data sources</h2>
          <p className="mt-1 text-sm text-slate-soft">Only add sources that publish an official RSS/Atom feed or API and allow automated access. Never add a site that needs a login or CAPTCHA.</p>
          <ul className="mt-4 grid gap-3">{(sources ?? []).map((s) => (
            <li key={s.id} className="rounded-lg border border-line p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><p className="font-semibold">{s.name} <span className="font-normal text-slate-soft">· {s.source_type}</span></p><p className="break-all text-xs text-slate-soft">{s.endpoint ?? s.base_url}</p>{s.last_run_at && <p className="text-xs text-slate-soft">Last run {new Date(s.last_run_at).toLocaleString("en-IN")}</p>}</div>
                <div className="flex gap-2">
                  <form action={runNow}><input type="hidden" name="id" value={s.id} /><button disabled={!s.is_enabled} className="rounded-full bg-orange px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40">Run now</button></form>
                  <form action={toggleSource}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="on" value={s.is_enabled ? "0" : "1"} /><button className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold">{s.is_enabled ? "Disable" : "Enable"}</button></form>
                  <form action={deleteSource}><input type="hidden" name="id" value={s.id} /><ConfirmButton message="Remove this source?" className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600">Remove</ConfirmButton></form>
                </div>
              </div>
            </li>))}</ul>
          <details className="mt-4"><summary className="cursor-pointer font-semibold">+ Add a source</summary>
            <form action={addSource} className="mt-4 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <F label="Name"><input name="name" required className={inputCls} /></F>
                <F label="Website (https://…)"><input name="base_url" required className={inputCls} /></F>
                <F label="Type"><select name="source_type" className={inputCls}><option value="rss">RSS / Atom feed</option><option value="api">Official API (manual for now)</option><option value="manual_link">Manual link only</option></select></F>
                <F label="Feed address (https://…)"><input name="endpoint" className={inputCls} /></F>
                <F label="Items become"><select name="default_kind" defaultValue="announcement" className={inputCls}>{KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select></F>
              </div>
              <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="terms_checked" className="mt-1 h-4 w-4" />I have read this website&apos;s terms of use and robots.txt, and automated access to this feed is permitted.</label>
              <button className="h-11 w-fit rounded-full bg-navy px-6 font-semibold text-white">Add source</button>
            </form></details>
        </section>
      )}
    </div>
  );
}
