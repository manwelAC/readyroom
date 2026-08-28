"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth/auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState(""); const [sent, setSent] = useState(false); const [loading, setLoading] = useState(false);
  async function submit(e: FormEvent) { e.preventDefault(); setLoading(true); await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` }); setSent(true); setLoading(false); }
  return <AuthShell><div><Link href="/login" className="mb-10 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft className="size-4" />Back to log in</Link><p className="mb-5 font-mono text-[10px] tracking-[0.26em] text-blue-400">READYROOM / RECOVERY</p><h1 className="font-heading text-4xl font-semibold tracking-[-0.045em]">Reset your access.</h1><p className="mt-4 text-[15px] leading-7 text-slate-400">Enter the email connected to your ReadyRoom account.</p>{sent ? <p className="mt-8 flex gap-2 border border-blue-900/60 bg-blue-950/20 px-3 py-3 text-sm leading-6 text-blue-200"><Check className="mt-0.5 size-4 shrink-0" />If an account exists for that email, we sent a reset link.</p> : <form onSubmit={submit} className="mt-8 space-y-5"><label className="block"><span className="mb-2 block text-xs font-semibold text-slate-300">Email</span><input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="h-12 w-full rounded-lg border border-slate-700 bg-slate-950/70 px-4 text-sm text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /></label><button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-500 text-sm font-bold hover:bg-blue-400 disabled:opacity-60">{loading ? <Loader2 className="size-4 animate-spin" /> : <>Send Reset Link <ArrowRight className="size-4" /></>}</button></form>}</div></AuthShell>;
}
