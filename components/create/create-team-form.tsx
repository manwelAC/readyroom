"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Select } from "@base-ui/react/select";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Eye, Flag, Globe2, Info, Link2, Loader2, LockKeyhole, MapPin, Radio, ShieldCheck, UsersRound, X } from "lucide-react";

const servers = [
  { value: "global", label: "Global", note: "International version" },
  { value: "garena", label: "Garena", note: "Southeast Asia" },
  { value: "china", label: "China", note: "Mainland China" },
  { value: "vietnam", label: "Vietnam", note: "Vietnam version" },
  { value: "korea", label: "Korea", note: "Korean version" },
];
const inputClass = "mt-2 h-11 w-full rounded-md border border-slate-700/80 bg-[#07101a] px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-700 hover:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";
const labelClass = "block text-xs font-semibold text-slate-400";

type TeamFormValues = { name: string; clan_name: string; server: string; country_code: string; region: string; contact_url: string };

export function CreateTeamForm({ teamId, initialValues, modal = false, afterSave = "scrim" }: { teamId?: string; initialValues?: TeamFormValues; modal?: boolean; afterSave?: "scrim" | "close" }) {
  const router = useRouter();
  const editing = Boolean(teamId);
  const [form, setForm] = useState<TeamFormValues>(initialValues ?? { name: "", clan_name: "", server: "garena", country_code: "", region: "", contact_url: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const update = (field: keyof typeof form, value: string) => { setDirty(true); setForm(current => ({ ...current, [field]: value })); };
  function close() { if (dirty && !window.confirm("Discard the team details you entered?")) return; router.back(); }
  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); close(); } };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (form.name.trim().length < 2) return setError("Give your team a name before saving.");
    setSubmitting(true);
    try {
      const response = await fetch(teamId ? `/api/teams/${teamId}` : "/api/teams", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't save your team.");
      setDirty(false);
      if (!editing && afterSave === "close") {
        window.dispatchEvent(new CustomEvent("readyroom:saved-team-created", { detail: { id: result.team_id } }));
        router.back();
        window.setTimeout(() => router.refresh(), 50);
      }
      else router.push(editing ? `/teams/${teamId}` : `/create/scrim?team=${result.team_id}`);
      router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We couldn't save your team."); }
    finally { setSubmitting(false); }
  }

  const selectedServer = servers.find(server => server.value === form.server);
  return <div className={`relative z-10 w-full max-w-[1380px] ${modal ? "team-modal-form" : ""}`}><form onSubmit={submit} className="grid overflow-hidden rounded-2xl border border-slate-700/80 bg-[#07101a]/90 text-slate-100 shadow-[0_35px_110px_rgba(0,0,0,.46)] lg:grid-cols-[270px_minmax(0,1fr)_280px]">
    <TeamContext />
    <header className="relative border-b border-slate-800 bg-[#050b13] px-5 py-5 sm:px-8 sm:py-7 lg:col-start-2"><div className="flex items-center justify-between lg:hidden"><span className="inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[.16em] text-blue-400"><Radio className="size-3" />Saved team preset</span>{modal ? <button type="button" onClick={close} aria-label="Close" className="grid size-9 place-items-center text-slate-500"><X className="size-5" /></button> : <Link href="/teams" aria-label="Close" className="grid size-9 place-items-center text-slate-500"><X className="size-5" /></Link>}</div><h1 className="mt-4 font-interface text-2xl font-semibold tracking-[-.045em] sm:text-3xl lg:mt-0">{editing ? "Update saved team" : "Create saved team"}</h1><p className="mt-2 max-w-xl text-xs leading-5 text-slate-500 sm:text-sm">{editing ? "Changes apply to future posts only. Existing Scrim listings keep their original details." : "Save your team details to use faster in Scrim creation. This does not create a managed organization."}</p></header>
    <TeamPreview form={form} server={selectedServer?.label || "Not set"} close={modal ? close : undefined} />
    <div className="p-5 sm:p-8 lg:col-start-2"><div className="grid gap-x-6 gap-y-5 sm:grid-cols-2"><Field label="Team name" required><input autoFocus value={form.name} maxLength={60} onChange={e => update("name", e.target.value)} placeholder="e.g., NightRaid PH" className={inputClass} /></Field><Field label="Clan name" hint="Optional"><input value={form.clan_name} maxLength={60} onChange={e => update("clan_name", e.target.value)} placeholder="e.g., NightRaid Esports" className={inputClass} /></Field><Field label="CODM server" required><ServerSelect value={form.server} onChange={value => update("server", value)} /></Field><Field label="Country" hint="Optional"><input value={form.country_code} maxLength={2} onChange={e => update("country_code", e.target.value.toUpperCase())} placeholder="PH" className={inputClass} /></Field><Field label="Region" hint="Optional"><input value={form.region} maxLength={80} onChange={e => update("region", e.target.value)} placeholder="e.g., Southeast Asia" className={inputClass} /></Field><Field label="Contact link" hint="Optional"><input type="url" value={form.contact_url} maxLength={500} onChange={e => update("contact_url", e.target.value)} placeholder="https://discord.gg/..." className={inputClass} /></Field></div><MobileTeamPreview form={form} server={selectedServer?.label || "Not set"} />{error && <p role="alert" className="mt-5 rounded-md border border-red-500/25 bg-red-500/[.08] px-4 py-3 text-sm text-red-300">{error}</p>}<footer className="sticky bottom-0 z-20 -mx-5 mt-7 flex items-center gap-3 border-t border-slate-800 bg-[#07101a]/95 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 backdrop-blur-xl sm:static sm:mx-0 sm:justify-between sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-6 sm:backdrop-blur-none">{modal ? <button type="button" onClick={close} className="inline-flex h-11 items-center gap-2 px-2 text-sm text-slate-500"><ArrowLeft className="size-4" />Cancel</button> : <Link href={teamId ? `/teams/${teamId}` : "/teams"} className="inline-flex h-11 items-center gap-2 px-2 text-sm text-slate-500"><ArrowLeft className="size-4" />Back</Link>}<button disabled={submitting} className="group inline-flex h-12 flex-1 items-center justify-center gap-2 rounded bg-blue-600 px-7 text-sm font-bold hover:bg-blue-500 disabled:opacity-60 sm:flex-none">{submitting ? <><Loader2 className="size-4 animate-spin" />Saving</> : <>{editing ? "Save changes" : "Save team"}<ArrowRight className="size-4 transition group-hover:translate-x-1" /></>}</button></footer></div>
    <div className="hidden border-t border-slate-800 px-8 py-5 text-xs text-slate-500 lg:col-start-2 lg:block"><Info className="mr-2 inline size-4 text-blue-400" />You can update or deactivate this Saved Team anytime from My teams.</div>
  </form></div>;
}

function ServerSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <Select.Root value={value} onValueChange={next => next && onChange(next)}>
    <Select.Trigger className="mt-2 flex h-11 w-full items-center justify-between rounded-md border border-slate-700/80 bg-[#07101a] px-3.5 text-left text-sm text-slate-100 outline-none transition hover:border-slate-600 data-[popup-open]:border-blue-500 data-[popup-open]:ring-2 data-[popup-open]:ring-blue-500/10"><span className="flex items-center gap-2.5"><Globe2 className="size-4 text-blue-400" /><Select.Value /></span><Select.Icon><ChevronDown className="size-4 text-slate-500 transition data-[popup-open]:rotate-180" /></Select.Icon></Select.Trigger>
    <Select.Portal><Select.Positioner sideOffset={8} className="z-[100] outline-none"><Select.Popup className="w-[var(--anchor-width)] origin-[var(--transform-origin)] overflow-hidden rounded-md border border-slate-700 bg-[#101a2a] p-1.5 text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,.55)] transition data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"><Select.List>{servers.map(server => <Select.Item key={server.value} value={server.value} className="group grid cursor-default grid-cols-[1fr_20px] items-center rounded px-3 py-2.5 outline-none transition data-[highlighted]:bg-blue-500/10"><span><Select.ItemText className="block text-sm font-semibold text-slate-200 group-data-[highlighted]:text-white">{server.label}</Select.ItemText><span className="mt-0.5 block text-[11px] text-slate-600 group-data-[highlighted]:text-slate-400">{server.note}</span></span><Select.ItemIndicator><Check className="size-4 text-blue-400" /></Select.ItemIndicator></Select.Item>)}</Select.List></Select.Popup></Select.Positioner></Select.Portal>
  </Select.Root>;
}

function TeamContext() { return <aside className="relative hidden overflow-hidden border-r border-slate-800 bg-[#050b13] p-8 lg:row-span-3 lg:flex lg:flex-col"><span className="grid size-14 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-400"><UsersRound className="size-6" /></span><h2 className="mt-8 font-interface text-3xl font-semibold leading-tight tracking-[-.04em]">One identity.<br />Every future<br /><span className="text-blue-500">Scrim.</span></h2><p className="mt-6 text-sm leading-7 text-slate-500">Create a private reusable Team preset without creating a managed organization.</p><div className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full border border-blue-500/10 shadow-[0_0_0_36px_rgba(37,99,235,.025),0_0_0_72px_rgba(37,99,235,.02)]" /><div className="relative mt-auto space-y-4 border-t border-slate-800 pt-6 text-xs text-slate-500"><p className="flex items-center gap-3"><LockKeyhole className="size-4 text-blue-400" />Reusable across posts</p><p className="flex items-center gap-3"><ShieldCheck className="size-4 text-blue-400" />Private to your account</p></div></aside>; }

function TeamPreview({ form, server, close }: { form: TeamFormValues; server: string; close?: () => void }) { return <aside className="relative hidden border-l border-slate-800 bg-[#050b13] p-7 lg:col-start-3 lg:row-span-3 lg:block">{close && <button type="button" onClick={close} aria-label="Close" className="absolute right-5 top-5 text-slate-500 hover:text-white"><X className="size-5" /></button>}<h2 className="inline-flex items-center gap-2 font-interface text-sm font-semibold"><Eye className="size-4" />Live preview</h2><span className="mx-auto mt-10 grid size-20 place-items-center rounded-full border border-blue-500 text-blue-300"><UsersRound className="size-8" /></span><p className="mt-8 font-mono text-[8px] uppercase tracking-[.15em] text-blue-400">Team name</p><p className="mt-2 truncate font-interface text-lg font-semibold">{form.name || "Your team"}</p><div className="mt-6 divide-y divide-slate-800 border-y border-slate-800"><PreviewRow icon={<ShieldCheck />} label="Clan" value={form.clan_name || "Not set"} /><PreviewRow icon={<Globe2 />} label="Server" value={server} /><PreviewRow icon={<Flag />} label="Country" value={form.country_code || "Not set"} /><PreviewRow icon={<MapPin />} label="Region" value={form.region || "Not set"} /><PreviewRow icon={<Link2 />} label="Contact link" value={form.contact_url || "Not set"} /></div></aside>; }

function MobileTeamPreview({ form, server }: { form: TeamFormValues; server: string }) { return <details className="mt-6 rounded-md border border-slate-800 bg-[#050b13] lg:hidden"><summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3"><span className="inline-flex items-center gap-2 text-sm font-semibold"><Eye className="size-4 text-blue-400" />Live preview</span><span className="max-w-32 truncate text-xs text-slate-500">{form.name || "Your team"}</span></summary><div className="grid gap-3 border-t border-slate-800 p-4 text-xs text-slate-500 sm:grid-cols-2"><PreviewRow icon={<ShieldCheck />} label="Clan" value={form.clan_name || "Not set"} /><PreviewRow icon={<Globe2 />} label="Server" value={server} /><PreviewRow icon={<Flag />} label="Country" value={form.country_code || "Not set"} /><PreviewRow icon={<MapPin />} label="Region" value={form.region || "Not set"} /></div></details>; }

function PreviewRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <div className="flex min-w-0 gap-3 py-3"><span className="mt-0.5 text-slate-500 [&>svg]:size-4">{icon}</span><div className="min-w-0"><p className="font-mono text-[8px] uppercase tracking-[.12em] text-slate-600">{label}</p><p className="mt-1 truncate text-xs text-slate-300">{value}</p></div></div>; }
function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) { return <label className={labelClass}><span className="flex items-center gap-1.5">{label}{required && <span className="text-blue-400">*</span>}{hint && <span className="font-normal text-slate-600">{hint}</span>}</span>{children}</label>; }
