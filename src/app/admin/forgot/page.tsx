"use client";
import { useActionState } from "react";
import Link from "next/link";
import { sendReset, type LoginState } from "@/lib/auth-actions";
export default function Forgot() {
  const [s, action, pending] = useActionState<LoginState, FormData>(sendReset, {});
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-4">
      <form action={action} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="text-center font-display text-xl font-semibold text-navy">Reset password</h1>
        <label htmlFor="email" className="mt-6 block text-sm font-medium">Admin email</label>
        <input id="email" name="email" type="email" required className="mt-1.5 h-12 w-full rounded-lg border border-line px-4" />
        {s.error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{s.error}</p>}
        {s.ok && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{s.ok}</p>}
        <button disabled={pending} className="mt-6 h-12 w-full rounded-full bg-orange font-semibold text-white disabled:opacity-60">{pending ? "Sending…" : "Send reset link"}</button>
        <p className="mt-4 text-center text-sm"><Link href="/admin/login" className="text-orange hover:underline">Back to login</Link></p>
      </form>
    </div>
  );
}
