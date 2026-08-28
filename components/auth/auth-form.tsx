"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleGoogle() {
    setLoading(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (authError) {
      setError("We couldn't connect to Google. Please try again.");
      setLoading(false);
    }
  }

  async function handleFacebook() {
    setLoading(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "facebook",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        scopes: "email,public_profile",
      },
    });
    if (authError) {
      setError("We couldn't connect to Facebook. Please try again.");
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (mode === "signup" && password !== confirmPassword) {
      setError("Your passwords do not match.");
      setLoading(false);
      return;
    }

    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } });

    if (result.error) {
      setError(mode === "login" ? "We couldn't sign you in. Check your email and password and try again." : "We couldn't create your account. Check your details and try again.");
    } else if (mode === "signup" && !result.data.session) {
      setMessage(`We sent a confirmation link to ${email}. Verify your email to enter ReadyRoom.`);
    } else {
      router.push(mode === "login" && result.data.user?.user_metadata?.onboarding_completed ? "/discover" : "/onboarding");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="w-full max-w-[420px]">
      <div className="mb-8">
        <h1 className="font-heading text-4xl font-semibold tracking-[-0.045em] text-white sm:text-[46px]">{mode === "login" ? "Welcome back." : "Enter the ReadyRoom."}</h1>
        <p className="mt-4 max-w-sm text-[15px] leading-7 text-slate-400">{mode === "login" ? "Your next scrim might already be waiting." : "Create your account and start discovering scrims, tournaments, and clans."}</p>
      </div>

      <button onClick={handleGoogle} disabled={loading} className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-700 bg-slate-100 text-sm font-semibold text-slate-900 transition hover:bg-white disabled:opacity-60">
        <span className="grid size-5 place-items-center rounded-full bg-white text-sm font-bold text-[#4285f4]">G</span>
        Continue with Google
      </button>
      <button onClick={handleFacebook} disabled={loading} className="mt-3 flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-700 bg-[#1877f2] text-sm font-semibold text-white transition hover:bg-[#2d85f3] disabled:opacity-60">
        <span className="grid size-5 place-items-center rounded-full bg-white text-base font-bold text-[#1877f2]">f</span>
        Continue with Facebook
      </button>
      <div className="my-7 flex items-center gap-3 text-xs text-slate-600"><span className="h-px flex-1 bg-slate-800" />or<span className="h-px flex-1 bg-slate-800" /></div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-300">Email</span><input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 w-full rounded-lg border border-slate-700 bg-slate-950/70 px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></label>
        <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-300">{mode === "login" ? "Password" : "Create Password"}</span><input required minLength={6} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 w-full rounded-lg border border-slate-700 bg-slate-950/70 px-4 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></label>
        {mode === "signup" && <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-300">Confirm Password</span><input required minLength={6} type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-12 w-full rounded-lg border border-slate-700 bg-slate-950/70 px-4 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></label>}
        {mode === "login" && <div className="text-right"><Link href="/forgot-password" className="text-xs text-slate-400 transition hover:text-blue-400">Forgot password?</Link></div>}
        {error && <p role="alert" className="border border-red-900/60 bg-red-950/30 px-3 py-3 text-sm text-red-300">{error}</p>}
        {message && <p role="status" className="flex gap-2 border border-blue-900/60 bg-blue-950/20 px-3 py-3 text-sm leading-6 text-blue-200"><Check className="mt-0.5 size-4 shrink-0" />{message}</p>}
        <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-500 text-sm font-bold text-white transition hover:bg-blue-400 disabled:opacity-60">{loading ? <Loader2 className="size-4 animate-spin" /> : mode === "login" ? <>Log In <ArrowRight className="size-4" /></> : <>Create Account <ArrowRight className="size-4" /></>}</button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-500">{mode === "login" ? "New to ReadyRoom?" : "Already in ReadyRoom?"} <Link href={mode === "login" ? "/signup" : "/login"} className="font-semibold text-blue-400 hover:text-blue-300">{mode === "login" ? "Create account →" : "Log in →"}</Link></p>
    </div>
  );
}
