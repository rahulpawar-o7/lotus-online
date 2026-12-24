"use client";
import { useActionState } from "react";
import { setPassword, type LoginState } from "@/lib/auth-actions";
export default function SetPassword() {
  const [s, action, pending] = useActionState<LoginState, FormData>(setPassword, {});
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-4">
      <form action={action} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="text-center font-display text-xl font-semibold text-navy">Choose a new password</h1>
        <label htmlFor="password" className="mt-6 block text-sm font-medium">New password (12+ characters)</label>
        <input id="password" name="password" type="password" minLength={12} autoComplete="new-password" required className="mt-1.5 h-12 w-full rounded-lg border border-line px-4" />
        <label htmlFor="password2" className="mt-4 block text-sm font-medium">Repeat password</label>
        <input id="password2" name="password2" type="password" minLength={12} autoComplete="new-password" required className="mt-1.5 h-12 w-full rounded-lg border border-line px-4" />
        {s.error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{s.error}</p>}
        <button disabled={pending} className="mt-6 h-12 w-full rounded-full bg-orange font-semibold text-white disabled:opacity-60">{pending ? "Saving…" : "Save password"}</button>
      </form>
    </div>
  );
}
