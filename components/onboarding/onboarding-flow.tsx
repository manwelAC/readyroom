"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Check, Radio } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const steps = [
  { label: "Scrims", title: "Find the right scrim, faster.", copy: "Browse available scrim slots by time, category, ruleset, server, and region." },
  { label: "Tournaments", title: "See what the community is competing in.", copy: "Discover tournament promotions from organizers across the CODM community." },
  { label: "Clans", title: "Find your place in the community.", copy: "Discover clans, their teams, server presence, and recruitment opportunities." },
];

export function OnboardingFlow() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const current = steps[step];

  async function finish() {
    setLoading(true);
    await createClient().auth.updateUser({ data: { onboarding_completed: true } });
    window.location.assign("/discover");
  }

  return <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#070b13] text-white"><header className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-10 lg:px-14"><div className="flex items-center gap-3 text-sm font-bold tracking-[0.2em]"><Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={42} height={42} className="size-9 object-contain" priority />READYROOM</div><span className="text-xs text-slate-500">{step + 1} / {steps.length}</span></header><main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center px-6 py-12 sm:px-10 lg:px-14"><div className="grid w-full gap-14 lg:grid-cols-[220px_1fr] lg:items-center lg:gap-28"><aside className="hidden lg:block"><div className="flex items-center gap-2 text-xs font-semibold text-blue-400"><Radio className="size-4" />READYROOM</div><div className="mt-12 space-y-5">{steps.map((item, index) => <div key={item.label} className={`flex items-center gap-3 text-sm ${index === step ? "text-white" : "text-slate-600"}`}><span className={`grid size-6 place-items-center rounded-full border text-[10px] ${index < step ? "border-blue-500 bg-blue-500 text-white" : index === step ? "border-blue-400 text-blue-300" : "border-slate-700"}`}>{index < step ? <Check className="size-3" /> : `0${index + 1}`}</span>{item.label}</div>)}</div></aside><section className="max-w-xl"><p className="mb-5 font-mono text-xs tracking-[0.18em] text-blue-400">{String(step + 1).padStart(2, "0")} / {current.label.toUpperCase()}</p><h1 className="font-heading text-4xl font-semibold leading-tight tracking-[-0.05em] sm:text-6xl">{current.title}</h1><p className="mt-6 max-w-lg text-base leading-7 text-slate-400 sm:text-lg">{current.copy}</p><div className="mt-12 flex items-center gap-4"><button onClick={step === steps.length - 1 ? finish : () => setStep(step + 1)} disabled={loading} className="inline-flex h-12 items-center gap-2 rounded-lg bg-blue-500 px-6 text-sm font-bold transition hover:bg-blue-400 disabled:opacity-60">{loading ? "Loading…" : step === steps.length - 1 ? "Get Started" : "Next"}<ArrowRight className="size-4" /></button><button onClick={finish} disabled={loading} className="text-sm text-slate-500 hover:text-slate-200">Skip</button></div><div className="mt-12 flex gap-2 lg:hidden">{steps.map((item, index) => <span key={item.label} className={`h-1 rounded-full transition-all ${index === step ? "w-8 bg-blue-400" : "w-2 bg-slate-700"}`} />)}</div></section></div></main><div className="onboarding-lines" aria-hidden="true" /><div className="onboarding-watermark" aria-hidden="true" /></div>;
}
