"use client";
import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail, Lock, ArrowLeft } from "lucide-react";
import { login, sendMagicLink, type LoginState } from "@/lib/auth-actions";

export function LoginForm({
  dbReady,
  notice,
  logoUrl = "/logo.png",
  logoLightUrl = "/logo-light.png",
}: {
  dbReady: boolean;
  notice?: string;
  logoUrl?: string;
  logoLightUrl?: string;
}) {
  const [mode, setMode] = useState<"otp" | "password">("password");
  const [pwState, pwAction, pwPending] = useActionState<LoginState, FormData>(login, {});
  const [otpState, otpAction, otpPending] = useActionState<LoginState, FormData>(sendMagicLink, {});

  return (
    <div className="grid min-h-screen place-items-center bg-navy px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <Image src={logoUrl} alt="Lotus Online Services" width={367} height={240} priority unoptimized className="mx-auto h-24 w-auto dark:hidden" />
        <Image src={logoLightUrl} alt="Lotus Online Services" width={367} height={240} priority unoptimized className="mx-auto hidden h-24 w-auto dark:block" />
        <h1 className="mt-5 text-center font-display text-2xl font-semibold text-navy">Owner Sign In</h1>
        <p className="mt-1 text-center text-xs text-slate-soft">
          Ek baar sign in karein — is browser par aap dashboard se services, vacancies aur schemes seedhe manage kar sakte hain.
        </p>

        {!dbReady && (
          <p role="alert" className="mt-4 rounded-lg bg-orange/10 p-3 text-xs text-orange-700">
            Database abhi connect nahi hai. Supabase details add karke <code>SETUP.md</code> ke steps follow karein.
          </p>
        )}
        {notice && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">
            {notice}
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 rounded-full bg-paper p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode("password")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 transition ${mode === "password" ? "bg-navy text-white" : "text-navy/70 hover:text-navy"}`}
          >
            <Lock className="h-3.5 w-3.5" />Password
          </button>
          <button
            type="button"
            onClick={() => setMode("otp")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 transition ${mode === "otp" ? "bg-navy text-white" : "text-navy/70 hover:text-navy"}`}
          >
            <Mail className="h-3.5 w-3.5" />One-Time Link
          </button>
        </div>

        {mode === "password" ? (
          <form action={pwAction} className="mt-5">
            <label htmlFor="email" className="block text-sm font-medium">Owner Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="lotusonline11@gmail.com"
              defaultValue=""
              required
              className="mt-1.5 h-12 w-full rounded-lg border border-line px-4"
            />
            <label htmlFor="password" className="mt-4 block text-sm font-medium">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-1.5 h-12 w-full rounded-lg border border-line px-4"
            />
            {pwState.error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{pwState.error}</p>}
            <button disabled={pwPending} className="mt-6 h-12 w-full rounded-full bg-orange font-semibold text-white hover:bg-orange-700 disabled:opacity-60">
              {pwPending ? "Signing in…" : "Sign in to Dashboard"}
            </button>
            <p className="mt-4 text-center text-sm">
              <Link href="/admin/forgot" className="text-orange hover:underline">Forgot password?</Link>
            </p>
          </form>
        ) : (
          <form action={otpAction} className="mt-5">
            <label htmlFor="otp-email" className="block text-sm font-medium">Owner Email</label>
            <input
              id="otp-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="lotusonline11@gmail.com"
              required
              className="mt-1.5 h-12 w-full rounded-lg border border-line px-4"
            />
            <p className="mt-2 text-xs text-slate-soft">
              Aapke email par ek one-time login link bheja jayega — bina password type kiye seedha Owner Dashboard khulega.
            </p>
            {otpState.error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{otpState.error}</p>}
            {otpState.ok && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{otpState.ok}</p>}
            <button disabled={otpPending} className="mt-5 h-12 w-full rounded-full bg-orange font-semibold text-white hover:bg-orange-700 disabled:opacity-60">
              {otpPending ? "Sending link…" : "Send One-Time Sign In Link"}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-line pt-4 text-center text-xs text-slate-soft">
          <Link href="/" className="inline-flex items-center gap-1 font-medium text-navy hover:text-orange">
            <ArrowLeft className="h-3.5 w-3.5" />Back to website
          </Link>
          <p className="mt-2">Authorised owner/staff only.</p>
        </div>
      </div>
    </div>
  );
}
