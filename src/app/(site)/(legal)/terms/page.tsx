import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms & Conditions" };
export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold">Terms & Conditions</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-slate-soft">
        <p>LOTUS ONLINE SERVICES is an independent service provider and is not a government department or a government-authorised body unless a specific authorisation exists. Government applications, approvals and fees remain subject to the rules and decisions of the respective department.</p>
        <p>Information on government schemes, vacancies and notifications is compiled from official sources for convenience and carries a last verified date. Always confirm details on the official website before applying.</p>
        <p>Details you submit through our enquiry form (name, mobile number, optional email and message) are used only to respond to your enquiry.</p>
        <p className="text-sm">Owner review pending: this text is a starting draft and should be reviewed by the owner (and a legal adviser if desired) before launch.</p>
      </div>
    </div>
  );
}
