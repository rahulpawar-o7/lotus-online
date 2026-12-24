"use client";
import { useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { login, type LoginState } from "@/lib/auth-actions";

export default function Login() {
  const [s, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-4">
      <form action={action} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <Image src="/logo.svg" alt="Lotus Online Services" width={160} height={52} className="mx-auto h-14 w-auto" priority />
        <h1 className="mt-6 text-center font-display text-xl font-semibold text-navy">Owner Login</h1>
        <label htmlFor="email" className="mt-6 block text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="mt-1.5 h-12 w-full rounded-lg border border-line px-4" />
        <label htmlFor="password" className="mt-4 block text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="mt-1.5 h-12 w-full rounded-lg border border-line px-4" />
        {s.error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{s.error}</p>}
        <button disabled={pending} className="mt-6 h-12 w-full rounded-full bg-orange font-semibold text-white hover:bg-orange-700 disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
        <p className="mt-4 text-center text-sm"><Link href="/admin/forgot" className="text-orange hover:underline">Forgot password?</Link></p>
        <p className="mt-2 text-center text-xs text-slate-soft">Authorised staff only.</p>
      </form>
    </div>
  );
}
