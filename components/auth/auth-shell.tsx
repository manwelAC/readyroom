import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return <main className="auth-environment min-h-screen overflow-hidden bg-[#070b13] text-white"><header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-10 lg:px-12"><Link href="/" className="flex items-center gap-3 text-sm font-bold tracking-[0.2em]"><Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={42} height={42} className="size-9 object-contain" priority />READYROOM</Link><Link href="mailto:hello@readyroom.gg" className="flex items-center gap-1 text-sm text-slate-400 hover:text-white">Help <ArrowUpRight className="size-3.5" /></Link></header><Image src="/assets/ready-room.logo.png" alt="" width={760} height={760} className="auth-logo-watermark" aria-hidden="true" /><div className="auth-signal auth-signal-one" aria-hidden="true" /><div className="auth-signal auth-signal-two" aria-hidden="true" /><div className="relative z-10 mx-auto grid min-h-[calc(100vh-90px)] max-w-5xl items-center gap-16 px-6 pb-16 pt-8 sm:px-10 lg:grid-cols-[minmax(260px,360px)_460px] lg:gap-28 lg:px-12 lg:pb-24"><BrandIntro /><div className="order-1 w-full max-w-[460px] lg:order-2">{children}</div></div><div className="auth-arc auth-arc-one" aria-hidden="true" /><div className="auth-arc auth-arc-two" aria-hidden="true" /><div className="auth-doorway" aria-hidden="true" /></main>;
}

function BrandIntro() {
  return <section className="order-2 max-w-sm lg:order-1"><p className="mb-4 font-mono text-[11px] tracking-[0.16em] text-blue-400">A HOME FOR CODM COMPETITION</p><h2 className="font-heading text-3xl font-semibold leading-tight tracking-[-0.04em] text-slate-100 sm:text-4xl">Find your place in the ReadyRoom.</h2><p className="mt-5 max-w-xs text-[15px] leading-7 text-slate-400">ReadyRoom brings scrims, tournaments, and clans into one focused community platform for competitive Call of Duty: Mobile.</p></section>;
}
