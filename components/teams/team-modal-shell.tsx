"use client";

import { Radio, ShieldCheck, Sparkles } from "lucide-react";

export function TeamModalShell({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#04070d]/88 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Create a saved team">
    <div className="relative flex min-h-full items-start justify-center p-0 sm:p-6 lg:items-center lg:p-10">
      <div className="pointer-events-none fixed inset-0 opacity-40 [background:radial-gradient(circle_at_72%_20%,rgba(37,99,235,.22),transparent_28%),linear-gradient(90deg,transparent_49.9%,rgba(96,165,250,.06)_50%,transparent_50.1%)]" />
      <section className="relative grid w-full max-w-5xl overflow-hidden bg-[#08101c] shadow-[0_40px_140px_rgba(0,0,0,.72)] sm:rounded-[2rem] sm:border sm:border-slate-700/80 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="relative hidden overflow-hidden border-r border-slate-800 bg-[#07101c] p-7 lg:flex lg:flex-col">
          <div className="absolute -left-28 top-20 size-72 rounded-full border border-blue-500/15" /><div className="absolute -left-16 top-32 size-48 rounded-full border border-blue-500/10" />
          <span className="relative inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[.18em] text-blue-400"><Radio className="size-3" />Identity channel</span>
          <div className="relative mt-16"><p className="font-interface text-2xl font-semibold leading-tight tracking-[-.04em] text-white">One identity.<br />Every future Scrim.</p><p className="mt-4 text-xs leading-5 text-slate-500">Create a private reusable preset without creating a managed organization.</p></div>
          <div className="relative mt-auto space-y-4 border-t border-slate-800 pt-5"><Signal icon={<Sparkles />} text="Reusable posting details" /><Signal icon={<ShieldCheck />} text="Private to your account" /></div>
        </aside>
        <div className="relative min-w-0 bg-[radial-gradient(circle_at_85%_10%,rgba(37,99,235,.09),transparent_28%)]">{children}</div>
      </section>
    </div>
  </div>;
}

function Signal({ icon, text }: { icon: React.ReactNode; text: string }) { return <div className="flex items-center gap-2.5 text-[11px] text-slate-500"><span className="text-blue-400 [&>svg]:size-3.5">{icon}</span>{text}</div>; }
