"use client";
import { useActionState, useRef, useState } from "react";
import { Eye, X } from "lucide-react";
import { saveUpdate, type FormState } from "@/lib/update-actions";
import { KINDS, datesToText, parseDates } from "@/lib/cms";
import { UpdateDetail } from "@/components/UpdateDetail";
import type { UpdateFull } from "@/lib/updates";
import type { Lang } from "@/lib/i18n";

type U = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const box = "mt-1.5 w-full rounded-lg border border-line bg-white px-4 text-base";
const toLocal = (s?: string | null) => (s ? new Date(s).toISOString().slice(0, 16) : "");

function Field({ name, label, hint, err, children }: { name: string; label: string; hint?: string; err?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-soft">{hint}</p>}
      {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
    </div>
  );
}
function Sec({ t, children }: { t: string; children: React.ReactNode }) {
  return <section className="grid gap-4 rounded-xl border border-line bg-white p-5"><h2 className="font-display text-lg font-semibold">{t}</h2>{children}</section>;
}

export function UpdateForm({ u, needVerify, cats = [] }: { u?: U; needVerify?: boolean; cats?: { id: string; name_en: string; kind: string }[] }) {
  const [s, action, pending] = useActionState<FormState, FormData>(saveUpdate, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<UpdateFull | null>(null);
  const [previewLang, setPreviewLang] = useState<Lang>("en");
  const f = s.fields ?? {};

  const text = (name: string, label: string, o: { hint?: string; type?: string; required?: boolean } = {}) => (
    <Field name={name} label={label} hint={o.hint} err={f[name]}>
      <input id={name} name={name} type={o.type ?? "text"} required={o.required} defaultValue={u?.[name] ?? ""} className={`${box} h-12`} />
    </Field>
  );
  const area = (name: string, label: string, rows = 3, hint?: string) => (
    <Field name={name} label={label} hint={hint} err={f[name]}>
      <textarea id={name} name={name} rows={rows} defaultValue={u?.[name] ?? ""} className={`${box} py-3`} />
    </Field>
  );

  function openPreview() {
    if (!formRef.current) return;
    const fd = new FormData(formRef.current);
    const val = (k: string) => {
      const v = String(fd.get(k) ?? "").trim();
      return v || null;
    };
    const draft: UpdateFull = {
      id: u?.id ?? "preview",
      kind: val("kind") ?? "vacancy",
      slug: u?.slug ?? "preview",
      title: val("title") ?? "(Untitled)",
      title_hi: val("title_hi"),
      department: val("department"),
      department_hi: val("department_hi"),
      govt_level: val("govt_level") ?? "state",
      category_id: val("category_id"),
      short_description: val("short_description"),
      short_description_hi: val("short_description_hi"),
      detailed_description: val("detailed_description"),
      detailed_description_hi: val("detailed_description_hi"),
      eligibility: val("eligibility"),
      eligibility_hi: val("eligibility_hi"),
      benefits: val("benefits"),
      benefits_hi: val("benefits_hi"),
      required_documents: val("required_documents"),
      required_documents_hi: val("required_documents_hi"),
      how_to_apply: val("how_to_apply"),
      how_to_apply_hi: val("how_to_apply_hi"),
      location: val("location"),
      location_hi: val("location_hi"),
      total_posts: val("total_posts"),
      qualification: val("qualification"),
      qualification_hi: val("qualification_hi"),
      age_limit: val("age_limit"),
      age_limit_hi: val("age_limit_hi"),
      application_fee: val("application_fee"),
      application_fee_hi: val("application_fee_hi"),
      selection_process: val("selection_process"),
      selection_process_hi: val("selection_process_hi"),
      salary: val("salary"),
      salary_hi: val("salary_hi"),
      important_dates: parseDates(String(fd.get("important_dates") ?? "")),
      start_date: val("start_date"),
      last_date: val("last_date"),
      application_link: val("application_link"),
      official_link: val("official_link"),
      source_url: val("source_url"),
      image_url: fd.get("remove_image") === "on" ? null : (u?.image_url ?? null),
      pdf_url: fd.get("remove_pdf") === "on" ? null : (u?.pdf_url ?? null),
      last_verified_at: val("last_verified_at"),
      publish_at: val("publish_at"),
      expires_at: val("expires_at"),
      is_featured: fd.get("is_featured") === "on",
      origin: u?.origin ?? "manual",
    };
    setPreview(draft);
  }

  return (
    <>
      <form ref={formRef} action={action} className="grid max-w-4xl gap-5">
        {u?.id && <input type="hidden" name="id" value={u.id} />}
        {needVerify && <p className="rounded-lg bg-orange/10 p-3 text-sm text-orange-700">Before publishing, fill the Source link and Last verified date below.</p>}

        <Sec t="1. Basic details">
          <Field name="kind" label="What are you adding?">
            <select id="kind" name="kind" defaultValue={u?.kind ?? "vacancy"} className={`${box} h-12`}>
              {KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
            </select>
          </Field>
          <Field name="category_id" label="Category" hint="Used for filters on the website.">
            <select id="category_id" name="category_id" defaultValue={u?.category_id ?? ""} className={`${box} h-12`}>
              <option value="">No category</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
            </select>
          </Field>
          {text("title", "Title (English)", { required: true, hint: "Example: MPESB Police Constable Recruitment 2026" })}
          {text("title_hi", "Title (Hindi, optional)")}
          <div className="grid gap-4 sm:grid-cols-2">
            {text("department", "Department / Organisation")}
            <Field name="govt_level" label="Central or State">
              <select id="govt_level" name="govt_level" defaultValue={u?.govt_level ?? "state"} className={`${box} h-12`}>
                <option value="central">Central Government</option><option value="state">Madhya Pradesh / State</option><option value="other">Other</option>
              </select>
            </Field>
          </div>
          {area("short_description", "Short description", 2, "1–2 lines shown in lists.")}
          {area("detailed_description", "Detailed description", 6)}
        </Sec>

        <Sec t="2. Eligibility, documents and how to apply">
          {area("eligibility", "Eligibility")}
          {area("benefits", "Benefits (for schemes)")}
          {area("required_documents", "Required documents", 3, "One per line.")}
          {area("how_to_apply", "How to apply")}
        </Sec>

        <Sec t="3. Vacancy details (only if it is a job)">
          <div className="grid gap-4 sm:grid-cols-2">
            {text("total_posts", "Total posts", { hint: "Only if officially announced." })}
            {text("location", "Job location")}
            {text("qualification", "Educational qualification")}
            {text("age_limit", "Age limit")}
            {text("application_fee", "Application fee")}
            {text("salary", "Salary (if officially stated)")}
          </div>
          {area("selection_process", "Selection process", 2)}
        </Sec>

        <details className="rounded-xl border border-line bg-white p-5">
          <summary className="cursor-pointer font-display text-lg font-semibold">Hindi content (optional — shown when visitor selects हिंदी)</summary>
          <p className="mt-1 text-xs text-slate-soft">Any field left empty falls back to the English version automatically.</p>
          <div className="mt-4 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {text("department_hi", "Department (Hindi)")}
              {text("location_hi", "Location (Hindi)")}
            </div>
            {area("short_description_hi", "Short description (Hindi)", 2)}
            {area("detailed_description_hi", "Detailed description (Hindi)", 5)}
            {area("eligibility_hi", "Eligibility (Hindi)")}
            {area("benefits_hi", "Benefits (Hindi)")}
            {area("required_documents_hi", "Required documents (Hindi)", 3, "One per line.")}
            {area("how_to_apply_hi", "How to apply (Hindi)")}
            <div className="grid gap-4 sm:grid-cols-2">
              {text("qualification_hi", "Qualification (Hindi)")}
              {text("age_limit_hi", "Age limit (Hindi)")}
              {text("application_fee_hi", "Application fee (Hindi)")}
              {text("salary_hi", "Salary (Hindi)")}
            </div>
            {area("selection_process_hi", "Selection process (Hindi)", 2)}
          </div>
        </details>

        <Sec t="4. Dates">
          <div className="grid gap-4 sm:grid-cols-2">
            {text("start_date", "Application start date", { type: "date" })}
            {text("last_date", "Application last date", { type: "date" })}
          </div>
          <Field name="important_dates" label="Other important dates" hint="One per line, like  Exam date: 2026-03-15">
            <textarea id="important_dates" name="important_dates" rows={3} defaultValue={datesToText(u?.important_dates)} className={`${box} py-3`} />
          </Field>
        </Sec>

        <Sec t="5. Links and files">
          {text("application_link", "Apply online link", { hint: "Must start with https://" })}
          {text("official_link", "Official website link")}
          {text("source_url", "Source URL (where you found this)", { hint: "Required to publish." })}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="pdf" label="Official notification (PDF, max 10 MB)">
              <input id="pdf" name="pdf" type="file" accept="application/pdf" className={`${box} py-2.5`} />
              {u?.pdf_url && (
                <div className="mt-1.5 flex items-center gap-3 text-xs">
                  <a href={u.pdf_url} target="_blank" rel="noopener noreferrer" className="text-orange hover:underline">Current PDF</a>
                  <label className="inline-flex items-center gap-1 text-red-600"><input type="checkbox" name="remove_pdf" className="h-3.5 w-3.5" />Remove</label>
                </div>
              )}
            </Field>
            <Field name="image" label="Image (JPG/PNG/WebP, max 3 MB)">
              <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" className={`${box} py-2.5`} />
              {u?.image_url && (
                <div className="mt-1.5 flex items-center gap-3 text-xs">
                  <a href={u.image_url} target="_blank" rel="noopener noreferrer" className="text-orange hover:underline">Current image</a>
                  <label className="inline-flex items-center gap-1 text-red-600"><input type="checkbox" name="remove_image" className="h-3.5 w-3.5" />Remove</label>
                </div>
              )}
            </Field>
          </div>
        </Sec>

        <Sec t="6. Verification and publishing">
          {text("last_verified_at", "Last verified date", { type: "date", hint: "The date you checked this on the official source. Required to publish." })}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="publish_at" label="Publish date & time (optional)" hint="Leave empty to publish now. A future time schedules it.">
              <input id="publish_at" name="publish_at" type="datetime-local" defaultValue={toLocal(u?.publish_at)} className={`${box} h-12`} />
            </Field>
            <Field name="expires_at" label="Expiry date & time (optional)">
              <input id="expires_at" name="expires_at" type="datetime-local" defaultValue={toLocal(u?.expires_at)} className={`${box} h-12`} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_featured" defaultChecked={u?.is_featured} className="h-4 w-4" />Featured update</label>
        </Sec>

        {s.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{s.error}</p>}
        <div className="sticky bottom-0 -mx-4 flex flex-wrap gap-3 border-t border-line bg-paper/95 p-4 backdrop-blur sm:mx-0 sm:rounded-xl">
          <button type="button" onClick={openPreview} className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-white px-5 font-semibold hover:border-navy">
            <Eye className="h-4 w-4" />Preview
          </button>
          <button name="intent" value="draft" disabled={pending} className="h-12 rounded-full border border-navy px-6 font-semibold hover:bg-navy hover:text-white disabled:opacity-60">Save draft</button>
          <button name="intent" value="publish" disabled={pending} className="h-12 rounded-full bg-orange px-8 font-semibold text-white hover:bg-orange-700 disabled:opacity-60">{pending ? "Saving…" : "Publish"}</button>
        </div>
      </form>

      {preview && (
        <div role="dialog" aria-modal="true" aria-label="Update preview" className="fixed inset-0 z-50 overflow-y-auto bg-navy/70 p-4 backdrop-blur-sm">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl bg-paper shadow-2xl">
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-navy px-5 py-3 text-white">
              <span className="text-sm font-semibold">Preview (unsaved changes included)</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPreviewLang("en")} className={`rounded-full px-3 py-1 text-xs font-semibold ${previewLang === "en" ? "bg-orange text-white" : "bg-white/10 text-white"}`}>English</button>
                <button type="button" onClick={() => setPreviewLang("hi")} className={`rounded-full px-3 py-1 text-xs font-semibold ${previewLang === "hi" ? "bg-orange text-white" : "bg-white/10 text-white"}`}>हिंदी</button>
                <button type="button" onClick={() => setPreview(null)} aria-label="Close preview" className="ml-2 grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="h-4 w-4" /></button>
              </div>
            </div>
            <UpdateDetail u={preview} related={[]} lang={previewLang} />
          </div>
        </div>
      )}
    </>
  );
}
