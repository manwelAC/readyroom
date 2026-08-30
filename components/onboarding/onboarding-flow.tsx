"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, ReactNode, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Swords, Trophy, UsersRound } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

const TOTAL_STEPS = 4;
const operators = Array.from({ length: 30 }, (_, i) => `/assets/profile-icons/readyroom-operator-${String(i + 1).padStart(2, "0")}.png`);

export function OnboardingFlow() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(operators[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function go(next: number) { setDirection(next > step ? 1 : -1); setError(""); setStep(next); }
  async function save(nextBio = bio) {
    const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, bio: nextBio, avatar_url: avatarUrl }) });
    if (response.ok) return true;
    const result = await response.json().catch(() => null);
    setError(result?.error ?? "We couldn't save your profile. Please try again.");
    return false;
  }
  async function submitIdentity(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setLoading(true); setError(""); const ok = await save(""); setLoading(false); if (ok) go(2); }
  async function submitBio(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setLoading(true); setError(""); const ok = await save(); setLoading(false); if (ok) go(3); }
  async function finish() {
    setLoading(true); setError("");
    const { error: updateError } = await createClient().auth.updateUser({ data: { onboarding_completed: true } });
    if (updateError) { setError("We couldn't finish onboarding. Please try again."); setLoading(false); return; }
    router.push("/discover"); router.refresh();
  }

  const variants = {
    enter: { opacity: 0, x: reduced ? 0 : direction > 0 ? 56 : -56, scale: reduced ? 1 : .985 },
    center: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: reduced ? 0 : direction > 0 ? -56 : 56, scale: reduced ? 1 : .985 },
  };

  return <main className="relative min-h-dvh overflow-x-hidden bg-[#030810] text-white">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_48%,rgba(20,74,160,.18),transparent_30%),linear-gradient(115deg,transparent_0_69%,rgba(37,99,235,.07)_69%_76%,transparent_76%)]" />
    <div className="pointer-events-none absolute inset-0 opacity-[.045] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:72px_72px]" />
    <div className="relative mx-auto flex min-h-dvh max-w-[1440px] flex-col px-5 py-5 sm:px-8 sm:py-7 lg:px-12">
      <header className="flex items-center justify-center pb-3 lg:justify-between lg:border-b lg:border-slate-800/60 lg:pb-4">
        <div className="hidden items-center gap-2.5 font-interface text-[11px] font-bold tracking-[.12em] lg:flex"><Image src="/assets/ready-room.logo.png" alt="" width={34} height={34} className="size-8 object-contain" priority />READYROOM</div>
        <Progress step={step} />
      </header>
      <div className="relative flex flex-1 items-center py-4 lg:py-9">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.section key={step} custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: reduced ? 0 : .48, ease: [0.22, 1, 0.36, 1] }} className="grid w-full items-center gap-8 lg:grid-cols-[minmax(0,540px)_minmax(420px,1fr)] lg:gap-12">
            <div className="relative z-10 max-w-xl">
              {step === 0 && <Welcome onNext={() => go(1)} />}
              {step === 1 && <Identity username={username} setUsername={setUsername} avatarUrl={avatarUrl} setAvatarUrl={setAvatarUrl} loading={loading} error={error} onSubmit={submitIdentity} onBack={() => go(0)} />}
              {step === 2 && <ProfileBio bio={bio} setBio={setBio} loading={loading} error={error} onSubmit={submitBio} onBack={() => go(1)} />}
              {step === 3 && <Ready username={username} bio={bio} avatarUrl={avatarUrl} loading={loading} error={error} onBack={() => go(2)} onFinish={finish} />}
            </div>
            <OperatorStage step={step} avatarUrl={avatarUrl} />
          </motion.section>
        </AnimatePresence>
      </div>
      <footer className="flex items-center justify-center pt-3 lg:justify-between lg:border-t lg:border-slate-800/60 lg:pt-4"><span className="hidden font-mono text-[9px] uppercase tracking-[.18em] text-slate-700 lg:block">ReadyRoom identity setup</span><div className="flex gap-2">{Array.from({ length: TOTAL_STEPS }, (_, i) => <motion.span key={i} animate={{ width: i === step ? 28 : 16, backgroundColor: i === step ? "#2563eb" : "#1e293b" }} className="h-0.5" />)}</div></footer>
    </div>
  </main>;
}

function Progress({ step }: { step: number }) { return <ol aria-label="Onboarding progress" className="flex items-center gap-2 font-mono text-[9px] text-slate-600">{Array.from({ length: TOTAL_STEPS }, (_, i) => <li key={i} className="flex items-center gap-2"><motion.span animate={i === step ? { scale: 1.08, borderColor: "#3b82f6", color: "#60a5fa" } : { scale: 1, borderColor: "transparent", color: i < step ? "#94a3b8" : "#475569" }} className="grid size-5 place-items-center rounded-full border">{i + 1}</motion.span>{i < TOTAL_STEPS - 1 && <span className="h-px w-3 bg-slate-700 sm:w-5" />}</li>)}</ol>; }
function Eyebrow({ children }: { children: string }) { return <p className="font-mono text-[9px] uppercase tracking-[.18em] text-blue-400">{children}</p>; }
function Heading({ children }: { children: ReactNode }) { return <h1 className="mt-3 font-heading text-[clamp(3.25rem,8vw,6.2rem)] font-semibold uppercase leading-[.78] tracking-[-.025em]">{children}</h1>; }
function PrimaryButton({ children, loading = false, onClick }: { children: ReactNode; loading?: boolean; onClick?: () => void }) { return <button type={onClick ? "button" : "submit"} onClick={onClick} disabled={loading} className="group inline-flex h-12 w-full items-center justify-center gap-3 rounded bg-blue-600 px-5 font-interface text-xs font-bold text-white shadow-[0_12px_34px_rgba(37,99,235,.22)] transition hover:bg-blue-500 active:translate-y-px disabled:opacity-60 sm:w-auto sm:min-w-40">{children}<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" /></button>; }
function BackButton({ onClick, loading = false }: { onClick: () => void; loading?: boolean }) { return <button type="button" onClick={onClick} disabled={loading} className="inline-flex h-10 items-center justify-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-white sm:h-11 sm:rounded sm:border sm:border-slate-800 sm:px-4"><ArrowLeft className="size-3.5" />Back</button>; }
function ErrorText({ error }: { error: string }) { return <AnimatePresence>{error && <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 text-xs text-red-300">{error}</motion.p>}</AnimatePresence>; }

function Welcome({ onNext }: { onNext: () => void }) { return <div><Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={52} height={52} className="mb-5 size-11 object-contain lg:hidden" priority /><Eyebrow>Welcome to</Eyebrow><Heading>Ready<br /><span className="text-blue-600">Room</span></Heading><span className="mt-4 block h-0.5 w-7 bg-blue-600" /><p className="mt-5 max-w-sm text-xs leading-6 text-slate-400 sm:text-sm">The home for CODM players. Discover scrims, clans, and tournaments. Promote. Compete. Get noticed.</p><div className="mt-7 hidden space-y-4 lg:block"><Feature icon={<UsersRound />} title="Real players" copy="Connect with active and competitive players." /><Feature icon={<ShieldCheck />} title="Promote & grow" copy="Share your team, clan, or tournament." /><Feature icon={<Trophy />} title="Built for competition" copy="Everything you need, all in one place." /></div><MobileOperator image={operators[9]} /><div className="mt-5 lg:mt-8"><PrimaryButton onClick={onNext}>Get started</PrimaryButton></div></div>; }
function Feature({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) { return <div className="flex gap-3"><span className="mt-0.5 text-blue-500 [&>svg]:size-4">{icon}</span><div><p className="font-interface text-xs font-semibold text-slate-100">{title}</p><p className="mt-0.5 text-[10px] leading-4 text-slate-500">{copy}</p></div></div>; }

function Identity({ username, setUsername, avatarUrl, setAvatarUrl, loading, error, onSubmit, onBack }: { username: string; setUsername: (v: string) => void; avatarUrl: string; setAvatarUrl: (v: string) => void; loading: boolean; error: string; onSubmit: (e: FormEvent<HTMLFormElement>) => void; onBack: () => void }) {
  return <form onSubmit={onSubmit}><Eyebrow>Step 2 of 4</Eyebrow><Heading>Build your<br /><span className="text-blue-600">Callsign</span></Heading><span className="mt-4 block h-0.5 w-7 bg-blue-600" /><p className="mt-4 max-w-sm text-xs leading-5 text-slate-500">This is how other players will see and recognize you.</p><label className="mt-5 block"><span className="font-mono text-[8px] uppercase tracking-[.14em] text-slate-500">Display name</span><div className="mt-2 flex h-11 items-center rounded border border-slate-700 bg-[#07101a] px-3 focus-within:border-blue-500"><input autoFocus required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" value={username} onChange={e => setUsername(e.target.value)} placeholder="your_callsign" className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-700" /><span className="mr-2 font-mono text-[8px] text-slate-600">{username.length}/24</span><Check className={`size-3.5 ${username.length >= 3 ? "text-emerald-400" : "text-slate-800"}`} /></div></label><fieldset className="mt-5"><legend className="font-mono text-[8px] uppercase tracking-[.14em] text-slate-500">Choose your operator</legend><div className="mt-2 grid max-h-[216px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-6 lg:max-h-[190px] lg:grid-cols-5">{operators.map((operator, i) => <button key={operator} type="button" onClick={() => setAvatarUrl(operator)} aria-label={`Choose operator ${i + 1}`} aria-pressed={avatarUrl === operator} className={`relative aspect-square overflow-hidden rounded border bg-[#09111d] transition ${avatarUrl === operator ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-800 hover:border-slate-600"}`}><Image src={operator} alt="" fill sizes="96px" className="object-contain p-1" />{avatarUrl === operator && <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-blue-600"><Check className="size-2.5" /></span>}</button>)}</div></fieldset><ErrorText error={error} /><div className="mt-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3"><PrimaryButton loading={loading}>{loading ? "Saving..." : "Continue"}</PrimaryButton><BackButton onClick={onBack} loading={loading} /></div></form>;
}

function ProfileBio({ bio, setBio, loading, error, onSubmit, onBack }: { bio: string; setBio: (v: string) => void; loading: boolean; error: string; onSubmit: (e: FormEvent<HTMLFormElement>) => void; onBack: () => void }) {
  return <form onSubmit={onSubmit}><Eyebrow>Step 3 of 4</Eyebrow><Heading>Your profile,<br /><span className="text-blue-600">your identity</span></Heading><span className="mt-4 block h-0.5 w-7 bg-blue-600" /><p className="mt-4 max-w-sm text-xs leading-5 text-slate-500">Add a short bio so others know who you are and what you are about.</p><label className="mt-6 block"><span className="font-mono text-[8px] uppercase tracking-[.14em] text-slate-500">About you <span className="text-slate-700">(optional)</span></span><div className="relative mt-2"><textarea autoFocus maxLength={160} value={bio} onChange={e => setBio(e.target.value)} rows={5} placeholder="Competitive. Improve. Connect. Always looking for serious players and good vibes." className="w-full resize-none rounded border border-slate-800 bg-[#07101a] p-4 pb-8 text-xs leading-6 text-slate-200 outline-none transition placeholder:text-slate-700 focus:border-blue-500" /><span className="absolute bottom-3 right-3 font-mono text-[8px] text-slate-600">{bio.length} / 160</span></div></label><MobileOperator image={operators[29]} compact /><ErrorText error={error} /><div className="mt-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3"><span className="order-2 sm:order-1"><BackButton onClick={onBack} loading={loading} /></span><span className="order-1 sm:order-2"><PrimaryButton loading={loading}>{loading ? "Saving..." : "Continue"}</PrimaryButton></span></div></form>;
}

function Ready({ username, bio, avatarUrl, loading, error, onBack, onFinish }: { username: string; bio: string; avatarUrl: string; loading: boolean; error: string; onBack: () => void; onFinish: () => void }) {
  return <div className="text-center lg:text-left"><Image src="/assets/ready-room.logo.png" alt="" width={52} height={52} className="mx-auto mb-5 size-11 object-contain lg:hidden" /><Eyebrow>Step 4 of 4</Eyebrow><Heading>You are<br /><span className="text-blue-600">ready.</span></Heading><span className="mx-auto mt-4 block h-0.5 w-7 bg-blue-600 lg:mx-0" /><p className="mx-auto mt-4 max-w-sm text-xs leading-5 text-slate-500 lg:mx-0">Jump in, explore, and connect with the competitive CODM community. See you on the battlefield.</p><div className="mx-auto mt-7 flex max-w-sm items-center gap-4 rounded border border-slate-800 bg-[#07101a] p-4 text-left lg:mx-0"><div className="relative size-16 shrink-0 overflow-hidden rounded-full border border-blue-500/30 bg-slate-950"><Image src={avatarUrl} alt="Your selected operator" fill sizes="64px" className="object-contain" /></div><div className="min-w-0"><p className="truncate font-interface text-sm font-semibold">{username}</p><span className="mt-1 inline-flex rounded-sm bg-blue-600/15 px-2 py-1 font-mono text-[7px] uppercase tracking-[.14em] text-blue-400">CODM player</span><p className="mt-2 line-clamp-2 text-[9px] leading-4 text-slate-500">{bio || "Ready to discover scrims, clans, tournaments, and good competition."}</p></div></div><ErrorText error={error} /><div className="mt-7 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3"><span className="order-2 sm:order-1"><BackButton onClick={onBack} loading={loading} /></span><span className="order-1 sm:order-2"><PrimaryButton loading={loading} onClick={onFinish}>{loading ? "Entering..." : "Enter ReadyRoom"}</PrimaryButton></span></div></div>;
}

function OperatorStage({ step, avatarUrl }: { step: number; avatarUrl: string }) {
  const image = step === 0 ? operators[9] : step === 2 ? operators[29] : avatarUrl;
  return <div aria-hidden="true" className="relative order-first mx-auto hidden w-full max-w-xl lg:order-none lg:block lg:h-[min(72dvh,760px)]"><motion.div key={image} initial={{ opacity: 0, scale: .96, x: 24 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: .55, ease: [0.22, 1, .36, 1] }} className="absolute inset-0"><Image src={image} alt="" fill priority={step === 0} sizes="48vw" className="object-contain object-bottom drop-shadow-[0_28px_60px_rgba(0,0,0,.65)]" /></motion.div><div className="absolute bottom-[12%] right-[4%] h-1/2 w-1/2 -skew-x-[22deg] bg-blue-600/10 blur-2xl" /><Swords className="absolute right-[12%] top-[14%] size-4 text-blue-500/40" /></div>;
}

function MobileOperator({ image, compact = false }: { image: string; compact?: boolean }) {
  return <div aria-hidden="true" className={`relative mt-2 overflow-hidden lg:hidden ${compact ? "h-44" : "h-56"}`}><div className="absolute inset-x-[-30%] bottom-0 h-4/5 -skew-x-[28deg] bg-gradient-to-r from-transparent via-blue-700/30 to-blue-500/10" /><Image src={image} alt="" fill sizes="90vw" className="object-contain object-bottom drop-shadow-[0_22px_36px_rgba(0,0,0,.75)]" /><span className="absolute bottom-8 left-2 size-2 border-l border-t border-blue-500/60" /></div>;
}
