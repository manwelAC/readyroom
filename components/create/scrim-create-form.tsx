"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Eye, Globe2, Link2, Loader2, MapPin, Plus, Radio, Trash2, UsersRound, X } from "lucide-react";

type Slot = { id: number; scheduledAt: string; category: string; ruleset: string; details: string };
type Team = { id: number; savedTeamId: string | null; name: string; clanName: string; server: string; countryCode: string; region: string; contactUrl: string; slots: Slot[] };
type SavedTeam = { id: string; name: string; clan_name: string | null; server: string; country_code: string | null; region: string | null; contact_url: string | null };

const servers = ["global", "garena", "china", "vietnam", "korea"];
const categories = ["mixed", "boys", "girls"];
const inputClass = "mt-2 h-11 w-full min-w-0 rounded-md border border-slate-700/80 bg-[#07101a] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-700 hover:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";
const emptySlot = (id: number): Slot => ({ id, scheduledAt: "", category: "mixed", ruleset: "", details: "" });
const emptyTeam = (id: number): Team => ({ id, savedTeamId: null, name: "", clanName: "", server: "garena", countryCode: "", region: "", contactUrl: "", slots: [emptySlot(1)] });

export function ScrimCreateForm() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [teams, setTeams] = useState<Team[]>([emptyTeam(1)]);
  const [savedTeams, setSavedTeams] = useState<SavedTeam[]>([]);
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/teams").then(response => response.json()).then(result => {
      if (!active) return;
      const loaded = Array.isArray(result.teams) ? result.teams as SavedTeam[] : [];
      setSavedTeams(loaded);
      const selected = loaded.find(team => team.id === searchParams.get("team"));
      if (selected) setTeams([fromSaved(1, selected)]);
    }).finally(() => { if (active) setLoadingTeams(false); });
    return () => { active = false; };
  }, [searchParams]);

  useEffect(() => {
    const onCreated = async (event: Event) => {
      const id = (event as CustomEvent<{ id?: string }>).detail?.id;
      if (!id) return;
      const response = await fetch("/api/teams");
      const result = await response.json();
      const loaded = Array.isArray(result.teams) ? result.teams as SavedTeam[] : [];
      setSavedTeams(loaded);
      const createdTeam = loaded.find(team => team.id === id);
      if (createdTeam) setTeams(current => {
        if (!current[0]?.name) return current.map((team, index) => index === 0 ? fromSaved(team.id, createdTeam) : team);
        if (current.length >= 6) return current;
        return [...current, fromSaved(Math.max(...current.map(team => team.id)) + 1, createdTeam)];
      });
    };
    window.addEventListener("readyroom:saved-team-created", onCreated);
    return () => window.removeEventListener("readyroom:saved-team-created", onCreated);
  }, []);

  function updateTeam(id: number, patch: Partial<Team>) { setTeams(current => current.map(team => team.id === id ? { ...team, ...patch } : team)); }
  function chooseSaved(id: number, savedId: string) {
    const saved = savedTeams.find(team => team.id === savedId);
    if (saved) setTeams(current => current.map(team => team.id === id ? { ...fromSaved(id, saved), slots: team.slots } : team));
    else updateTeam(id, { savedTeamId: null, name: "", clanName: "", countryCode: "", region: "", contactUrl: "" });
  }
  function addTeam() { if (teams.length < 6) setTeams(current => [...current, emptyTeam(Math.max(...current.map(team => team.id)) + 1)]); }
  function removeTeam(id: number) { if (teams.length > 1) setTeams(current => current.filter(team => team.id !== id)); }
  function updateSlot(teamId: number, slotId: number, patch: Partial<Slot>) { setTeams(current => current.map(team => team.id === teamId ? { ...team, slots: team.slots.map(slot => slot.id === slotId ? { ...slot, ...patch } : slot) } : team)); }
  function addSlot(teamId: number) { setTeams(current => current.map(team => team.id === teamId && team.slots.length < 6 ? { ...team, slots: [...team.slots, emptySlot(Math.max(...team.slots.map(slot => slot.id)) + 1)] } : team)); }
  function removeSlot(teamId: number, slotId: number) { setTeams(current => current.map(team => team.id === teamId && team.slots.length > 1 ? { ...team, slots: team.slots.filter(slot => slot.id !== slotId) } : team)); }

  function next() {
    setError("");
    if (step === 1) {
      for (const team of teams) {
        if (team.name.trim().length < 2) return setError("Every team needs a name of at least 2 characters.");
        if (team.countryCode && !/^[A-Za-z]{2}$/.test(team.countryCode)) return setError("Use a two-letter country code for every team.");
        if (team.contactUrl) { try { new URL(team.contactUrl); } catch { return setError("Enter a valid contact link or leave it blank."); } }
      }
      return setStep(2);
    }
    for (const team of teams) for (const slot of team.slots) {
      if (!slot.scheduledAt) return setError(`${team.name}: every slot needs a date and time.`);
      if (new Date(slot.scheduledAt).getTime() <= Date.now()) return setError(`${team.name}: choose a future date and time.`);
      if (!slot.ruleset.trim()) return setError(`${team.name}: every slot needs a ruleset.`);
    }
    setStep(3);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step !== 3) return;
    setSubmitting(true); setError("");
    const payload = { caption, teams: teams.map(team => ({ saved_team_id: team.savedTeamId, name: team.name, clan_name: team.clanName, server: team.server, country_code: team.countryCode, region: team.region, contact_url: team.contactUrl, slots: team.slots.map(slot => ({ scheduled_at: slot.scheduledAt, category: slot.category, ruleset: slot.ruleset, details: slot.details })) })) };
    try {
      const response = await fetch("/api/posts/scrims", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't publish your listing.");
      setCreated(true);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We couldn't publish your listing."); }
    finally { setSubmitting(false); }
  }

  if (created) return <div className="relative z-10 w-full max-w-xl rounded-3xl border border-slate-700 bg-[#0c1422] p-8 text-slate-100"><Check className="size-10 text-emerald-400" /><h1 className="mt-5 font-interface text-3xl font-semibold">Your Scrim post is live.</h1><p className="mt-2 text-sm text-slate-400">All {teams.length} teams and their slots are now visible in Discover.</p><Link href="/discover" className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-bold">View Discover<ArrowRight className="size-4" /></Link></div>;

  return <div className="mx-auto w-full max-w-[1280px] text-slate-100">
    <header className="flex items-start justify-between gap-5"><div><h1 className="font-interface text-2xl font-semibold tracking-[-.04em] sm:text-4xl">Create Scrim</h1><p className="mt-1.5 text-xs leading-5 text-slate-500 sm:mt-2 sm:text-sm">Create your Scrim listing. Add teams and their slots.</p></div><Link href="/discover" aria-label="Close Scrim creation" className="grid size-9 shrink-0 place-items-center text-slate-400 hover:text-white sm:size-10"><X className="size-5 sm:size-6" /></Link></header>
    <StepRail step={step} />
    <form onSubmit={submit} className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 border-t border-slate-800/80 pt-5 sm:pt-6">{step === 1 && <TeamsStep teams={teams} savedTeams={savedTeams} loading={loadingTeams} update={updateTeam} choose={chooseSaved} add={addTeam} remove={removeTeam} caption={caption} setCaption={setCaption} />}{step === 2 && <SlotsStep teams={teams} update={updateSlot} add={addSlot} remove={removeSlot} />}{step === 3 && <Review teams={teams} caption={caption} />}<MobilePreview teams={teams} caption={caption} />{error && <p role="alert" className="mt-5 rounded-md border border-red-500/25 bg-red-500/[.08] px-4 py-3 text-sm text-red-300">{error} Your entered data is still here.</p>}<footer className="sticky bottom-0 z-20 -mx-5 mt-7 flex items-center gap-3 border-t border-slate-800 bg-[#050a12]/95 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 backdrop-blur-xl sm:static sm:mx-0 sm:justify-between sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-6 sm:backdrop-blur-none"><button type="button" onClick={() => step > 1 ? setStep(value => value - 1) : history.back()} className="inline-flex h-12 shrink-0 items-center gap-2 px-2 text-sm text-slate-500 hover:text-white sm:h-auto sm:px-0"><ArrowLeft className="size-4" /><span className="hidden min-[380px]:inline">{step === 1 ? "Cancel" : "Back"}</span></button>{step < 3 ? <button type="button" onClick={next} className="inline-flex h-12 flex-1 items-center justify-center gap-3 rounded bg-blue-600 px-5 text-sm font-bold hover:bg-blue-500 sm:flex-none sm:px-7">Next: {step === 1 ? "Add Slots" : "Review"}<ArrowRight className="size-4" /></button> : <button disabled={submitting} className="inline-flex h-12 flex-1 items-center justify-center gap-3 rounded bg-blue-600 px-5 text-sm font-bold hover:bg-blue-500 disabled:opacity-60 sm:flex-none sm:px-7">{submitting ? <><Loader2 className="size-4 animate-spin" />Publishing</> : <>Publish Scrim<ArrowRight className="size-4" /></>}</button>}</footer></div>
      <LivePreview teams={teams} caption={caption} step={step} />
    </form>
  </div>;
}

function StepRail({ step }: { step: number }) {
  const labels = ["Teams & Note", "Slots", "Review"];
  return <ol aria-label="Create Scrim progress" className="mt-6 grid grid-cols-3 gap-2 border-b border-slate-800/80 pb-4 sm:mt-8 sm:gap-3 sm:pb-5">{labels.map((label, index) => { const number = index + 1; const active = number === step; const done = number < step; return <li key={label} className="flex min-w-0 flex-col items-center gap-1.5 sm:flex-row sm:gap-3"><span className={`grid size-7 shrink-0 place-items-center rounded-full border font-mono text-xs ${active ? "border-blue-500 bg-blue-600 text-white" : done ? "border-emerald-500/50 text-emerald-400" : "border-slate-700 text-slate-500"}`}>{done ? <Check className="size-3.5" /> : number}</span><span className={`truncate text-[9px] sm:text-sm ${active ? "font-semibold text-slate-100" : "text-slate-500"}`}>{label}</span>{index < labels.length - 1 && <span className="ml-auto hidden h-px flex-1 bg-slate-700 sm:block" />}</li>; })}</ol>;
}

function MobilePreview({ teams, caption }: { teams: Team[]; caption: string }) {
  const slots = teams.reduce((total, team) => total + team.slots.length, 0);
  return <details className="mt-5 rounded-md border border-slate-800 bg-[#07101a]/70 lg:hidden"><summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3"><span className="inline-flex items-center gap-2 font-interface text-sm font-semibold"><Eye className="size-4 text-blue-400" />Preview draft</span><span className="font-mono text-[8px] uppercase tracking-[.12em] text-slate-500">{teams.length} teams · {slots} slots</span></summary><div className="border-t border-slate-800 p-4"><p className="font-mono text-[8px] uppercase tracking-[.14em] text-blue-400">Scrim note</p><p className="mt-2 text-xs leading-5 text-slate-500">{caption || "No Scrim note added."}</p><div className="mt-4 space-y-2">{teams.map((team, index) => <div key={team.id} className="border-l-2 border-blue-500 bg-[#050b13] px-3 py-2.5"><p className="text-xs font-semibold text-slate-200">{team.name || `Team ${index + 1}`}</p><p className="mt-1 text-[9px] text-slate-600">{titleCase(team.server)}{team.region || team.countryCode ? ` · ${team.region || team.countryCode}` : ""} · {team.slots.length} {team.slots.length === 1 ? "slot" : "slots"}</p></div>)}</div></div></details>;
}

function LivePreview({ teams, caption, step }: { teams: Team[]; caption: string; step: number }) {
  const slots = teams.flatMap(team => team.slots.map(slot => ({ team, slot })));
  return <aside className="hidden overflow-hidden rounded-md border border-slate-800 bg-[#07101a]/80 lg:sticky lg:top-6 lg:block"><header className="flex items-center justify-between border-b border-slate-800 px-5 py-4"><h2 className="inline-flex items-center gap-2 font-interface text-sm font-semibold"><Eye className="size-4" />Preview</h2><span className="rounded bg-slate-800 px-2 py-1 font-mono text-[8px] uppercase tracking-[.12em] text-slate-300">Draft</span></header><div className="p-5"><p className="font-mono text-[9px] uppercase tracking-[.14em] text-blue-400">Scrim note</p><p className="mt-3 text-xs leading-5 text-slate-500">{caption || "No Scrim note added."}</p><div className="my-6 h-px bg-slate-800" /><p className="font-mono text-[9px] uppercase tracking-[.14em] text-blue-400">Teams ({teams.length})</p><div className="mt-4 space-y-3">{teams.map((team, index) => <article key={team.id} className="border-l-2 border-blue-500 bg-[#050b13] p-4"><h3 className="font-interface text-sm font-semibold">{team.name || `Team ${index + 1}`}</h3><div className="mt-3 grid gap-2 text-[10px] text-slate-500"><span className="inline-flex items-center gap-2"><UsersRound className="size-3" />{team.clanName || "No clan name"}</span><span className="inline-flex items-center gap-2"><Globe2 className="size-3" />{team.server ? titleCase(team.server) : "Server not set"}</span><span className="inline-flex items-center gap-2"><MapPin className="size-3" />{team.region || team.countryCode || "No location set"}</span><span className="inline-flex items-center gap-2"><Link2 className="size-3" />{team.contactUrl || "No contact link"}</span></div></article>)}</div><div className="my-6 h-px bg-slate-800" /><p className="font-mono text-[9px] uppercase tracking-[.14em] text-blue-400">Slots ({slots.length})</p>{step === 1 ? <div className="mt-4 rounded border border-dashed border-slate-700 px-4 py-6 text-center"><Radio className="mx-auto size-4 text-slate-500" /><p className="mt-2 text-xs text-slate-400">Slots are configured next.</p></div> : <div className="mt-3 space-y-2">{slots.map(({ team, slot }) => <div key={`${team.id}-${slot.id}`} className="rounded border border-slate-800 p-3 text-[10px]"><p className="font-semibold text-slate-300">{team.name || "Unnamed team"}</p><p className="mt-1 text-slate-600">{slot.scheduledAt ? formatTime(slot.scheduledAt) : "Time not set"} · {titleCase(slot.category)} · {slot.ruleset || "No ruleset"}</p></div>)}</div>}</div><footer className="border-t border-slate-800 px-5 py-4 text-[10px] text-slate-500">You can review and publish in the final step.</footer></aside>;
}

function TeamsStep({ teams, savedTeams, loading, update, choose, add, remove, caption, setCaption }: { teams: Team[]; savedTeams: SavedTeam[]; loading: boolean; update: (id: number, patch: Partial<Team>) => void; choose: (id: number, savedId: string) => void; add: () => void; remove: (id: number) => void; caption: string; setCaption: (value: string) => void }) {
  return <section><label className="block border-b border-slate-800 pb-6 text-sm font-semibold text-slate-200">Scrim note <span className="font-normal text-slate-500">(optional)</span><span className="mt-1 block text-xs font-normal text-slate-500">Add a note or caption that everyone will see.</span><span className="relative mt-3 block"><textarea value={caption} maxLength={500} rows={3} onChange={event => setCaption(event.target.value)} placeholder="Example: Looking for strong and committed teams. Good vibes only." className={`${inputClass} mt-0 h-auto resize-y py-3 pb-8`} /><span className="absolute bottom-3 right-3 font-mono text-[9px] text-slate-600">{caption.length} / 500</span></span></label><div className="mt-6 flex items-end justify-between"><div><h2 className="font-interface text-lg font-semibold">Teams</h2><p className="mt-1 text-xs text-slate-500">Add between 1 and 6 teams.</p></div><span className="rounded bg-slate-800/70 px-3 py-1.5 font-mono text-[9px] text-slate-300">{teams.length} / 6 teams</span></div><div className="mt-4 grid gap-4">{teams.map((team, index) => <TeamCard key={team.id} team={team} number={index + 1} savedTeams={savedTeams} loading={loading} update={update} choose={choose} removable={teams.length > 1} remove={remove} />)}</div><button type="button" disabled={teams.length >= 6} onClick={add} className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-md border border-dashed border-blue-500/50 text-sm font-semibold text-blue-400 hover:bg-blue-500/[.06] disabled:opacity-40"><Plus className="size-4" />Add another team</button></section>;
}

function TeamCard({ team, number, savedTeams, loading, update, choose, removable, remove }: { team: Team; number: number; savedTeams: SavedTeam[]; loading: boolean; update: (id: number, patch: Partial<Team>) => void; choose: (id: number, savedId: string) => void; removable: boolean; remove: (id: number) => void }) {
  return <article className="min-w-0 overflow-hidden rounded-md border border-slate-700/80 bg-[#07101a]/70"><header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5"><h3 className="font-interface font-semibold">Team {number}</h3><div className="flex items-center gap-3"><label className="text-xs text-blue-400"><span className="sr-only">Select saved team</span><select disabled={loading} value={team.savedTeamId ?? ""} onChange={event => choose(team.id, event.target.value)} className="max-w-40 bg-transparent outline-none"><option value="">Select saved team</option>{savedTeams.map(saved => <option key={saved.id} value={saved.id}>{saved.name}</option>)}</select></label>{removable && <button type="button" onClick={() => remove(team.id)} className="inline-flex items-center gap-1.5 text-xs text-red-400" aria-label={`Remove team ${number}`}><Trash2 className="size-3.5" />Remove</button>}</div></header><div className="grid min-w-0 gap-4 p-4 sm:grid-cols-2 sm:p-5"><Field label="Team name" required><input value={team.name} maxLength={60} onChange={event => update(team.id, { name: event.target.value })} placeholder="Enter team name" className={inputClass} /></Field><Field label="Clan name" optional><input value={team.clanName} maxLength={60} onChange={event => update(team.id, { clanName: event.target.value })} placeholder="Enter clan name" className={inputClass} /></Field><div className="grid gap-4 sm:col-span-2 sm:grid-cols-3"><Field label="CODM server" required><select value={team.server} onChange={event => update(team.id, { server: event.target.value })} className={inputClass}>{servers.map(server => <option key={server} value={server}>{titleCase(server)}</option>)}</select></Field><Field label="Country code" optional><input value={team.countryCode} maxLength={2} onChange={event => update(team.id, { countryCode: event.target.value.toUpperCase() })} placeholder="PH" className={inputClass} /></Field><Field label="Region" optional><input value={team.region} maxLength={80} onChange={event => update(team.id, { region: event.target.value })} placeholder="Enter region" className={inputClass} /></Field></div><div className="sm:col-span-2"><Field label="Contact link" optional><input type="url" value={team.contactUrl} maxLength={500} onChange={event => update(team.id, { contactUrl: event.target.value })} placeholder="https://" className={inputClass} /></Field></div></div></article>;
}

function SlotsStep({ teams, update, add, remove }: { teams: Team[]; update: (teamId: number, slotId: number, patch: Partial<Slot>) => void; add: (teamId: number) => void; remove: (teamId: number, slotId: number) => void }) {
  return <section><Question step="Step 2 of 3" title="When can each team play?" copy="Slots belong to the team shown directly above them." /><div className="mt-6 space-y-5">{teams.map(team => <article key={team.id} className="rounded-2xl border border-slate-700 bg-[#09111d] p-4 sm:p-5"><header className="flex items-center gap-3 border-b border-slate-800 pb-4"><span className="grid size-9 place-items-center rounded-full bg-blue-500/10 font-bold text-blue-300">{team.name[0]?.toUpperCase()}</span><div><h2 className="font-interface font-semibold">{team.name}</h2><p className="text-xs text-slate-500">{titleCase(team.server)}{team.region ? ` · ${team.region}` : ""}</p></div></header><div className="mt-4 grid gap-3 lg:grid-cols-2">{team.slots.map((slot, index) => <div key={slot.id} className="rounded-xl border border-slate-800 bg-[#070d16] p-4"><div className="flex justify-between"><h3 className="text-sm font-semibold">Slot {index + 1}</h3>{team.slots.length > 1 && <button type="button" onClick={() => remove(team.id, slot.id)} className="text-slate-600 hover:text-red-400"><Trash2 className="size-4" /></button>}</div><div className="mt-3 grid gap-3 sm:grid-cols-2"><Field label="Date and time" required><input type="datetime-local" value={slot.scheduledAt} onChange={event => update(team.id, slot.id, { scheduledAt: event.target.value })} className={inputClass} /></Field><Field label="Category" required><select value={slot.category} onChange={event => update(team.id, slot.id, { category: event.target.value })} className={inputClass}>{categories.map(category => <option key={category}>{titleCase(category)}</option>)}</select></Field><Field label="Ruleset" required><input value={slot.ruleset} maxLength={40} onChange={event => update(team.id, slot.id, { ruleset: event.target.value })} placeholder="SNBT" className={inputClass} /></Field><Field label="Details" optional><input value={slot.details} maxLength={300} onChange={event => update(team.id, slot.id, { details: event.target.value })} placeholder="311, can host..." className={inputClass} /></Field></div></div>)}</div><button type="button" disabled={team.slots.length >= 6} onClick={() => add(team.id)} className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 disabled:opacity-40"><Plus className="size-4" />Add slot for {team.name}</button></article>)}</div></section>;
}

function Review({ teams, caption }: { teams: Team[]; caption: string }) { return <section><Question step="Step 3 of 3" title="Review your Scrim" copy={`${teams.length} teams · ${teams.reduce((total, team) => total + team.slots.length, 0)} total slots`} />{caption && <p className="mt-5 text-sm text-slate-300">{caption}</p>}<div className="mt-5 space-y-4">{teams.map(team => <article key={team.id} className="rounded-xl border border-slate-700 bg-[#09111d] p-5"><h2 className="font-interface text-lg font-semibold">{team.name}</h2><p className="mt-1 text-xs text-slate-500">{titleCase(team.server)}{team.region ? ` · ${team.region}` : ""}</p><div className="mt-4 border-t border-slate-800">{team.slots.map(slot => <div key={slot.id} className="flex items-center justify-between gap-4 border-b border-slate-800 py-3 text-sm"><span>{formatTime(slot.scheduledAt)}</span><span className="text-blue-300">{titleCase(slot.category)} · {slot.ruleset}</span></div>)}</div></article>)}</div></section>; }
function Question({ step, title, copy }: { step: string; title: string; copy: string }) { return <header><p className="font-mono text-[10px] uppercase tracking-[.14em] text-blue-400">{step}</p><h1 className="mt-2 font-interface text-2xl font-semibold tracking-[-.04em] sm:text-3xl">{title}</h1><p className="mt-2 text-sm text-slate-500">{copy}</p></header>; }
function Field({ label, optional, required, children }: { label: string; optional?: boolean; required?: boolean; children: React.ReactNode }) { return <label className="block min-w-0 text-xs font-semibold text-slate-400"><span>{label}{required && <span className="ml-1 text-blue-400">*</span>}{optional && <span className="ml-1 font-normal text-slate-600">Optional</span>}</span>{children}</label>; }
function fromSaved(id: number, saved: SavedTeam): Team { return { id, savedTeamId: saved.id, name: saved.name, clanName: saved.clan_name ?? "", server: saved.server, countryCode: saved.country_code ?? "", region: saved.region ?? "", contactUrl: saved.contact_url ?? "", slots: [emptySlot(1)] }; }
function titleCase(value: string) { return value ? value[0].toUpperCase() + value.slice(1) : value; }
function formatTime(value: string) { return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)); }
