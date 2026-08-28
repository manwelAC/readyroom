"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, ReactNode, useState } from "react";
import { ArrowLeft, ArrowRight, Check, MousePointer2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

const tourSteps = [
  { label: "Scrims", title: "Find the right scrim, faster.", copy: "Browse available scrim slots by time, category, ruleset, server, and region." },
  { label: "Tournaments", title: "See what the community is competing in.", copy: "Discover tournament promotions from organizers across the CODM community." },
  { label: "Clans", title: "Find your place in the community.", copy: "Discover clans, their teams, server presence, and recruitment opportunities." },
];

const stepLabels = ["Username", "About you", "Scrims", "Tournaments", "Clans"];

export function OnboardingFlow() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [profileStep, setProfileStep] = useState(0);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeStep = tourStep === null ? profileStep : tourStep + 2;

  async function saveProfile(nextBio: string) {
    const response = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, bio: nextBio }),
    });
    if (response.ok) return true;
    const result = await response.json().catch(() => null);
    setError(result?.error ?? "We couldn't save your profile. Please try again.");
    return false;
  }

  async function continueProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const saved = await saveProfile(profileStep === 0 ? "" : bio);
    setLoading(false);
    if (!saved) return;

    setDirection(1);
    if (profileStep === 0) setProfileStep(1);
    else setTourStep(0);
  }

  async function skipBio() {
    setLoading(true);
    setError("");
    const saved = await saveProfile("");
    setLoading(false);
    if (!saved) return;
    setDirection(1);
    setTourStep(0);
  }

  async function finish() {
    setLoading(true);
    const { error: updateError } = await createClient().auth.updateUser({ data: { onboarding_completed: true } });
    if (updateError) {
      setError("We couldn't finish onboarding. Please try again.");
      setLoading(false);
      return;
    }
    router.push("/discover");
    router.refresh();
  }

  function nextTour() {
    if (tourStep === null) return;
    if (tourStep === tourSteps.length - 1) void finish();
    else {
      setDirection(1);
      setTourStep(tourStep + 1);
    }
  }

  const slide = {
    initial: { opacity: 0, y: reduceMotion ? 0 : direction > 0 ? 18 : -18 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: reduceMotion ? 0 : direction > 0 ? -12 : 12 },
  };
  const transition = { duration: reduceMotion ? 0 : 0.32, ease: "easeOut" as const };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#070b13] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[15%] hidden w-px bg-slate-800/50 lg:block" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-44 bottom-[-360px] size-[620px] rounded-full border border-blue-500/10 sm:-right-24" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-[-255px] size-[420px] rounded-full border border-blue-500/10" />

      <header className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-10 sm:py-7 lg:px-14">
        <div className="flex items-center gap-3 text-xs font-bold tracking-[0.22em] sm:text-sm">
          <Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={40} height={40} className="size-8 object-contain sm:size-9" priority />
          READYROOM
        </div>
        <span className="font-mono text-[11px] text-slate-500">{String(activeStep + 1).padStart(2, "0")} / 05</span>
      </header>

      <div className="relative z-10 px-5 sm:px-10 lg:hidden">
        <div className="flex gap-1.5">{stepLabels.map((label, index) => <div key={label} className="h-0.5 flex-1 overflow-hidden bg-slate-800"><motion.div initial={false} animate={{ scaleX: index <= activeStep ? 1 : 0 }} transition={{ duration: reduceMotion ? 0 : .35 }} className="h-full origin-left bg-blue-500" /></div>)}</div>
      </div>

      <main className="relative z-10 mx-auto grid min-h-[calc(100dvh-100px)] max-w-6xl px-5 pb-12 sm:px-10 lg:grid-cols-[220px_minmax(0,640px)] lg:items-center lg:gap-20 lg:px-14 lg:pb-20">
        <nav aria-label="Onboarding progress" className="hidden lg:block">
          <p className="mb-8 text-[10px] font-semibold tracking-[0.2em] text-slate-600">GETTING STARTED</p>
          <ol className="space-y-5">{stepLabels.map((label, index) => <li key={label} className={`flex items-center gap-3 text-sm transition-colors ${index === activeStep ? "text-white" : index < activeStep ? "text-slate-500" : "text-slate-700"}`}><span className={`grid size-6 place-items-center rounded-full border text-[10px] ${index < activeStep ? "border-blue-500 bg-blue-500 text-white" : index === activeStep ? "border-blue-400 text-blue-300" : "border-slate-800"}`}>{index < activeStep ? <Check className="size-3" /> : String(index + 1).padStart(2, "0")}</span>{label}</li>)}</ol>
        </nav>

        <div className="flex min-h-[calc(100dvh-145px)] items-center py-10 lg:min-h-0 lg:py-0">
          <AnimatePresence mode="wait" initial={false}>
            {tourStep === null ? (
              <motion.section key={`profile-${profileStep}`} {...slide} transition={transition} className="w-full max-w-xl">
                <p className="mb-5 font-mono text-xs tracking-[0.18em] text-blue-400">{profileStep === 0 ? "YOUR IDENTITY" : "OPTIONAL"}</p>
                <h1 className="font-heading text-[clamp(2.7rem,9vw,4.75rem)] font-semibold leading-[.98] tracking-[-0.055em]">{profileStep === 0 ? "Choose your Username." : "Tell us a little about you."}</h1>
                <p className="mt-5 max-w-lg text-base leading-7 text-slate-400 sm:mt-6 sm:text-lg">{profileStep === 0 ? "This is your public identity in ReadyRoom. Teams, clans, and organizers will see it." : "Your CODM role, server, or what you’re looking for is enough. You can also leave this blank."}</p>

                <form onSubmit={continueProfile} className="mt-9 sm:mt-11">
                  {profileStep === 0 ? <div><div className="flex h-16 items-center border-b border-slate-600 transition-colors focus-within:border-blue-400"><span className="mr-2 text-xl text-blue-400">@</span><input autoFocus required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" value={username} onChange={(event) => { setUsername(event.target.value); setError(""); }} placeholder="your_username" className="h-full min-w-0 flex-1 bg-transparent text-xl text-white outline-none placeholder:text-slate-700 sm:text-2xl" /></div><div className="mt-3 flex justify-between text-xs text-slate-600"><span>Letters, numbers, and underscores</span><span className="font-mono">{username.length}/24</span></div></div> : <div><textarea autoFocus maxLength={160} value={bio} onChange={(event) => setBio(event.target.value)} placeholder="Garena flex player looking for a competitive team…" rows={4} className="w-full resize-none border-b border-slate-600 bg-transparent py-3 text-lg leading-8 text-white outline-none transition-colors placeholder:text-slate-700 focus:border-blue-400" /><div className="mt-3 flex justify-between text-xs text-slate-600"><span>You can edit this later</span><span className="font-mono">{bio.length}/160</span></div></div>}

                  <AnimatePresence>{error && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-5 text-sm text-red-300">{error}</motion.p>}</AnimatePresence>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    {profileStep > 0 && <button type="button" onClick={() => { setDirection(-1); setError(""); setProfileStep(0); }} disabled={loading} className="inline-flex h-12 items-center gap-2 text-sm text-slate-400 transition hover:text-white"><ArrowLeft className="size-4" />Back</button>}
                    <button disabled={loading} className="group inline-flex h-12 min-w-32 items-center justify-center gap-2 rounded-lg bg-blue-500 px-6 text-sm font-bold transition-[background-color,transform] duration-100 hover:bg-blue-400 active:translate-y-px active:scale-[0.99] active:bg-blue-600 disabled:opacity-60 disabled:active:translate-y-0 disabled:active:scale-100">{loading ? "Checking…" : profileStep === 0 ? "Continue" : "Save and continue"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></button>
                    {profileStep === 1 && <button type="button" onClick={skipBio} disabled={loading} className="h-12 text-sm text-slate-500 transition hover:text-slate-200">Skip</button>}
                  </div>
                </form>
              </motion.section>
            ) : (
              <motion.section key={`tour-${tourStep}`} {...slide} transition={transition} className="w-full max-w-2xl">
                <p className="mb-5 font-mono text-xs tracking-[0.18em] text-blue-400">{tourSteps[tourStep].label.toUpperCase()}</p>
                <h1 className="font-heading text-[clamp(2.8rem,9vw,5rem)] font-semibold leading-[.98] tracking-[-0.055em]">{tourSteps[tourStep].title}</h1>
                <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">{tourSteps[tourStep].copy}</p>
                {error && <p role="alert" className="mt-6 text-sm text-red-300">{error}</p>}
                {tourStep === 0 && <ScrimPreview reduceMotion={Boolean(reduceMotion)} />}
                {tourStep === 1 && <TournamentPreview reduceMotion={Boolean(reduceMotion)} />}
                {tourStep === 2 && <ClanPreview reduceMotion={Boolean(reduceMotion)} />}
                <div className="mt-10 flex items-center gap-5 sm:mt-12"><button onClick={nextTour} disabled={loading} className="group inline-flex h-12 min-w-28 items-center justify-center gap-2 rounded-lg bg-blue-500 px-6 text-sm font-bold transition-[background-color,transform] duration-100 hover:bg-blue-400 active:translate-y-px active:scale-[0.99] active:bg-blue-600 disabled:opacity-60 disabled:active:translate-y-0 disabled:active:scale-100">{loading ? "Loading…" : tourStep === tourSteps.length - 1 ? "Enter ReadyRoom" : "Next"}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></button><button onClick={finish} disabled={loading} className="text-sm text-slate-500 transition hover:text-slate-200">Skip tour</button></div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function ScrimPreview({ reduceMotion }: { reduceMotion: boolean }) {
  return <PreviewShell label="SCRIM DISCOVERY" variant="scrims" reduceMotion={reduceMotion}><div className="flex items-center justify-between"><div className="h-2 w-24 rounded-full bg-slate-700" /><motion.div animate={reduceMotion ? {} : { opacity: [.35, 1, .35] }} transition={{ duration: 1.8, repeat: Infinity }} className="h-2 w-16 rounded-full bg-blue-500/60" /></div><div className="mt-4 flex gap-2"><div className="h-6 w-20 rounded border border-blue-500/30 bg-blue-500/10" /><div className="h-6 w-16 rounded border border-slate-800" /><div className="h-6 w-14 rounded border border-slate-800" /></div><div className="relative mt-3 space-y-2"><motion.div animate={reduceMotion ? {} : { y: [0, 0, 46, 46, 0] }} transition={{ duration: 4.8, repeat: Infinity, times: [0, .28, .42, .76, 1], ease: "easeInOut" }} className="absolute inset-x-0 top-0 h-10 rounded border border-blue-400/40 bg-blue-500/5" /><div className="relative flex h-10 items-center gap-3 px-3"><span className="size-5 rounded-full bg-slate-700" /><span className="h-2 w-24 rounded-full bg-slate-700" /><span className="ml-auto h-2 w-12 rounded-full bg-slate-800" /></div><div className="relative flex h-10 items-center gap-3 px-3"><span className="size-5 rounded-full bg-slate-800" /><span className="h-2 w-20 rounded-full bg-slate-800" /><span className="ml-auto h-2 w-14 rounded-full bg-slate-800" /></div></div><div className="mt-3 flex items-center gap-2 text-[10px] font-medium tracking-[.12em] text-slate-600"><motion.span animate={reduceMotion ? {} : { scale: [1, 1.35, 1] }} transition={{ duration: 1.6, repeat: Infinity }} className="size-1.5 rounded-full bg-blue-400" />BROWSING SCRIM SLOTS</div></PreviewShell>;
}

function PreviewShell({ children, label, variant, reduceMotion }: { children: ReactNode; label: string; variant: "scrims" | "tournaments" | "clans"; reduceMotion: boolean }) {
  const cursorPaths = {
    scrims: { x: [8, 74, 148, 118, 8], y: [42, 64, 42, 88, 42], times: [0, .22, .45, .7, 1] },
    tournaments: { x: [8, 58, 138, 92, 8], y: [42, 60, 44, 74, 42], times: [0, .24, .48, .72, 1] },
    clans: { x: [8, 54, 116, 174, 8], y: [42, 78, 52, 78, 42], times: [0, .2, .44, .7, 1] },
  }[variant];
  return <motion.div aria-hidden="true" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: reduceMotion ? 0 : .3 }} className="relative mt-9 w-full max-w-xl overflow-hidden border-y border-slate-800/80 py-4 sm:mt-10"><div className="mb-4 flex items-center justify-between"><div className="h-2 w-24 rounded-full bg-slate-700" /><span className="font-mono text-[9px] tracking-[.16em] text-slate-600">{label}</span></div>{children}<motion.div animate={reduceMotion ? {} : { x: cursorPaths.x, y: cursorPaths.y, opacity: [0, 1, 1, 1, 0], scale: [1, 1, .88, 1, 1] }} transition={{ duration: 5.2, repeat: Infinity, times: cursorPaths.times, ease: "easeInOut" }} className="pointer-events-none absolute left-0 top-0 z-10 text-blue-300 drop-shadow-[0_2px_5px_rgba(0,0,0,.8)]"><MousePointer2 className="size-4 fill-[#070b13]" /><motion.span animate={reduceMotion ? {} : { scale: [0, 0, 1, 1.8, 0], opacity: [0, 0, .8, 0, 0] }} transition={{ duration: 5.2, repeat: Infinity, times: cursorPaths.times }} className="absolute -left-1 -top-1 size-6 rounded-full border border-blue-400/70" /></motion.div></motion.div>;
}

function TournamentPreview({ reduceMotion }: { reduceMotion: boolean }) {
  return <PreviewShell label="TOURNAMENT DISCOVERY" variant="tournaments" reduceMotion={reduceMotion}><div className="flex gap-3"><motion.div animate={reduceMotion ? {} : { opacity: [.65, 1, .65] }} transition={{ duration: 2.5, repeat: Infinity }} className="h-16 w-16 shrink-0 rounded bg-slate-800" /><div className="flex-1 py-1"><div className="h-2.5 w-3/4 rounded-full bg-slate-700" /><div className="mt-3 h-2 w-1/2 rounded-full bg-slate-800" /><div className="mt-3 flex gap-2"><span className="h-4 w-12 rounded border border-blue-500/30 bg-blue-500/10" /><span className="h-4 w-16 rounded border border-slate-800" /></div></div></div><motion.div animate={reduceMotion ? {} : { x: [0, 5, 0] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }} className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3"><span className="h-2 w-28 rounded-full bg-slate-800" /><span className="h-7 w-20 rounded border border-blue-500/30 bg-blue-500/10" /></motion.div></PreviewShell>;
}

function ClanPreview({ reduceMotion }: { reduceMotion: boolean }) {
  return <PreviewShell label="CLAN DISCOVERY" variant="clans" reduceMotion={reduceMotion}><div className="grid grid-cols-3 gap-2">{["w-12", "w-10", "w-14"].map((width, index) => <motion.div key={width} animate={reduceMotion ? {} : { y: index === 1 ? [0, -4, 0] : [0, 0] }} transition={{ duration: 2.6, delay: index * .15, repeat: Infinity, ease: "easeInOut" }} className="border border-slate-800 p-3"><div className="size-7 rounded-full bg-slate-700" /><div className={`mt-3 h-2 ${width} max-w-full rounded-full bg-slate-700`} /><div className="mt-2 h-2 w-10 max-w-full rounded-full bg-slate-800" /><div className="mt-4 h-4 w-14 max-w-full rounded border border-blue-500/20 bg-blue-500/5" /></motion.div>)}</div><div className="mt-3 flex items-center gap-2 text-[10px] font-medium tracking-[.12em] text-slate-600"><motion.span animate={reduceMotion ? {} : { opacity: [.3, 1, .3] }} transition={{ duration: 1.8, repeat: Infinity }} className="size-1.5 rounded-full bg-blue-400" />FIND YOUR COMMUNITY</div></PreviewShell>;
}
