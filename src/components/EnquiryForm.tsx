"use client";
import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitEnquiry, type EnquiryState } from "@/lib/enquiry";

export function EnquiryForm({ hi, services }: { hi: boolean; services: { en: string; hi: string; slug: string }[] }) {
  const [s, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, {});
  if (s.ok) return (
    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
      <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
      <p className="mt-3 font-display text-xl font-semibold">{hi ? "धन्यवाद! हम जल्द संपर्क करेंगे।" : "Thank you! We will contact you soon."}</p>
    </div>
  );
  const f = s.fields ?? {};
  const inp = "mt-1.5 h-12 w-full rounded-lg border border-line bg-white px-4 text-base";
  const lbl = "text-sm font-medium";
  return (
    <form action={action} className="grid gap-4 rounded-xl border border-line bg-white p-6">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div><label className={lbl} htmlFor="name">{hi ? "आपका नाम" : "Your name"}</label><input id="name" name="name" required className={inp} />{f.name && <p className="mt-1 text-sm text-red-600">{f.name}</p>}</div>
      <div><label className={lbl} htmlFor="mobile">{hi ? "मोबाइल नंबर" : "Mobile number"}</label><input id="mobile" name="mobile" inputMode="numeric" maxLength={10} required className={inp} />{f.mobile && <p className="mt-1 text-sm text-red-600">{f.mobile}</p>}</div>
      <div><label className={lbl} htmlFor="email">{hi ? "ईमेल (वैकल्पिक)" : "Email (optional)"}</label><input id="email" name="email" type="email" className={inp} /></div>
      <div><label className={lbl} htmlFor="service">{hi ? "सेवा" : "Service"}</label>
        <select id="service" name="service" className={inp}><option value="">{hi ? "चुनें" : "Select"}</option>{services.map((x) => <option key={x.slug} value={x.en}>{hi ? x.hi : x.en}</option>)}</select></div>
      <div><label className={lbl} htmlFor="message">{hi ? "संदेश" : "Message"}</label><textarea id="message" name="message" rows={4} maxLength={1000} className="mt-1.5 w-full rounded-lg border border-line bg-white px-4 py-3 text-base" /></div>
      {s.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{s.error}</p>}
      <button disabled={pending} className="h-12 rounded-full bg-orange font-semibold text-white hover:bg-orange-700 disabled:opacity-60">{pending ? "…" : hi ? "भेजें" : "Send enquiry"}</button>
    </form>
  );
}
