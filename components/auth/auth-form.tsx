"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup";

function GoogleLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path fill="#4285F4" d="M21.6 12.23c0-.7-.06-1.37-.18-2.02H12v3.83h5.38a4.6 4.6 0 0 1-1.99 3.02v2.51h3.22c1.89-1.74 2.99-4.3 2.99-7.34Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.43l-3.22-2.51c-.9.6-2.05.96-3.4.96-2.61 0-4.82-1.76-5.61-4.13H3.06v2.59A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.39 13.89A6 6 0 0 1 6.08 12c0-.66.11-1.3.31-1.89V7.52H3.06A10 10 0 0 0 2 12c0 1.61.39 3.13 1.06 4.48l3.33-2.59Z" />
      <path fill="#EA4335" d="M12 5.98c1.47 0 2.79.5 3.83 1.49l2.87-2.87C16.97 2.99 14.7 2 12 2a10 10 0 0 0-8.94 5.52l3.33 2.59C7.18 7.74 9.39 5.98 12 5.98Z" />
    </svg>
  );
}

function FacebookLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current">
      <path d="M13.5 21v-8h2.75l.41-3h-3.16V8.08c0-.87.24-1.46 1.5-1.46h1.8V3.94c-.31-.04-1.37-.13-2.6-.13-2.57 0-4.33 1.57-4.33 4.46V10H7v3h2.87v8h3.63Z" />
    </svg>
  );
}

export function AuthForm({ mode }: { mode: Mode }) {
  const supabase = createClient();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleOAuth(provider: "google" | "facebook") {
    setLoading(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        ...(provider === "facebook" ? { scopes: "email,public_profile" } : {}),
      },
    });
    if (authError) {
      setError(`We couldn't connect to ${provider === "google" ? "Google" : "Facebook"}. Please try again.`);
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[420px]">
      <div className="mb-8">
        <h1 className="font-heading text-4xl font-semibold tracking-[-0.045em] text-white sm:text-[46px]">{mode === "login" ? "Welcome back." : "Enter the ReadyRoom."}</h1>
        <p className="mt-4 max-w-sm text-[15px] leading-7 text-slate-400">{mode === "login" ? "Your next scrim might already be waiting." : "Create your account and start discovering scrims, tournaments, and clans."}</p>
      </div>

      <button onClick={() => handleOAuth("google")} disabled={loading} className="relative flex h-12 w-full items-center justify-center rounded-lg border border-slate-700 bg-slate-100 text-sm font-semibold text-slate-900 transition hover:bg-white disabled:opacity-60">
        <span className="absolute left-4 grid size-6 place-items-center rounded-full bg-white"><GoogleLogo /></span>
        Continue with Google
      </button>
      <button onClick={() => handleOAuth("facebook")} disabled={loading} className="relative mt-3 flex h-12 w-full items-center justify-center rounded-lg border border-slate-700 bg-[#1877f2] text-sm font-semibold text-white transition hover:bg-[#2d85f3] disabled:opacity-60">
        <span className="absolute left-4 grid size-6 place-items-center rounded-full bg-white text-[#1877f2]"><FacebookLogo /></span>
        Continue with Facebook
      </button>

      {error && <p role="alert" className="mt-5 border border-red-900/60 bg-red-950/30 px-3 py-3 text-sm text-red-300">{error}</p>}
      {loading && <Loader2 className="mx-auto mt-6 size-4 animate-spin text-slate-500" />}
      <p className="mt-8 text-center text-sm text-slate-500">{mode === "login" ? "New to ReadyRoom?" : "Already in ReadyRoom?"} <Link href={mode === "login" ? "/signup" : "/login"} className="font-semibold text-blue-400 hover:text-blue-300">{mode === "login" ? "Create account →" : "Log in →"}</Link></p>
    </div>
  );
}
