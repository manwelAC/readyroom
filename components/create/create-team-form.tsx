"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Select } from "@base-ui/react/select";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Globe2, Loader2, Radio, UsersRound, X } from "lucide-react";

const servers = [
  { value: "global", label: "Global", note: "International version" },
  { value: "garena", label: "Garena", note: "Southeast Asia" },
  { value: "china", label: "China", note: "Mainland China" },
  { value: "vietnam", label: "Vietnam", note: "Vietnam version" },
  { value: "korea", label: "Korea", note: "Korean version" },
];
const inputClass = "mt-2 h-12 w-full rounded-xl border border-slate-700/80 bg-[#090f1a] px-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-700 hover:border-slate-600 focus:border-blue-400 focus:bg-[#0b1423] focus:ring-4 focus:ring-blue-500/10";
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
  return <div className={`relative z-10 w-full max-w-2xl ${modal ? "team-modal-form" : ""}`}>
    <div className="pointer-events-none absolute -inset-px rounded-[25px] bg-gradient-to-br from-blue-400/25 via-transparent to-blue-900/20 blur-sm" />
    <form onSubmit={submit} className="relative overflow-hidden rounded-3xl border border-slate-700/80 bg-[#0c1422] text-slate-100 shadow-[0_35px_110px_rgba(0,0,0,.48)]">
      <div className="relative border-b border-slate-800 bg-[#0a111d] px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-7">
        <div className="pointer-events-none absolute right-0 top-0 size-48 opacity-30 [background:radial-gradient(circle_at_center,rgba(59,130,246,.35),transparent_65%)]" />
        <div className="relative flex items-center justify-between"><span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-blue-300"><Radio className="size-3" />Team identity</span>{modal ? <button type="button" onClick={close} aria-label="Close" className="grid size-9 place-items-center rounded-full border border-slate-700 bg-slate-900/70 text-slate-500 transition hover:border-slate-600 hover:text-white"><X className="size-4" /></button> : <Link href="/teams" aria-label="Close" className="grid size-9 place-items-center rounded-full border border-slate-700 bg-slate-900/70 text-slate-500 transition hover:border-slate-600 hover:text-white"><X className="size-4" /></Link>}</div>
        <h1 className="relative mt-6 max-w-lg font-interface text-3xl font-semibold leading-[1.08] tracking-[-.045em] text-white sm:text-4xl">{editing ? "Update your saved team." : "Build the identity behind your posts."}</h1>
        <p className="relative mt-3 max-w-lg text-sm leading-6 text-slate-400">{editing ? "Changes apply to future posts only. Existing Scrim listings keep their original details." : "Save the details once. ReadyRoom will carry them into every Scrim listing you create."}</p>
      </div>

      <div className="grid lg:grid-cols-[180px_1fr]">
        <aside className="border-b border-slate-800 bg-[#09101b] p-5 lg:border-b-0 lg:border-r lg:p-6">
          <p className="font-mono text-[9px] uppercase tracking-[.18em] text-slate-600">Live identity</p>
          <div className="mt-4 flex items-center gap-3 lg:block">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-blue-400/25 bg-blue-500/10 font-interface text-xl font-bold text-blue-300 shadow-[inset_0_0_24px_rgba(59,130,246,.08)]">{form.name[0]?.toUpperCase() || <UsersRound className="size-5" />}</span>
            <div className="min-w-0 lg:mt-4"><p className="truncate font-interface text-sm font-semibold text-white">{form.name || "Your team"}</p><p className="mt-1 truncate text-xs text-slate-600">{form.clan_name || "Independent"}</p></div>
          </div>
          <div className="mt-5 hidden space-y-3 border-t border-slate-800 pt-5 lg:block"><SignalRow label="Server" value={selectedServer?.label || "—"} /><SignalRow label="Location" value={form.region || form.country_code || "Not set"} /></div>
        </aside>

        <div className="p-5 sm:p-8">
          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
            <Field label="Team name" required><input autoFocus value={form.name} maxLength={60} onChange={e => update("name", e.target.value)} placeholder="NightRaid PH" className={inputClass} /></Field>
            <Field label="Clan name" hint="Optional"><input value={form.clan_name} maxLength={60} onChange={e => update("clan_name", e.target.value)} placeholder="NightRaid Esports" className={inputClass} /></Field>
            <Field label="CODM server" required><ServerSelect value={form.server} onChange={value => update("server", value)} /></Field>
            <Field label="Country" hint="Optional"><input value={form.country_code} maxLength={2} onChange={e => update("country_code", e.target.value.toUpperCase())} placeholder="PH" className={inputClass} /></Field>
            <Field label="Region" hint="Optional"><input value={form.region} maxLength={80} onChange={e => update("region", e.target.value)} placeholder="Southeast Asia" className={inputClass} /></Field>
            <Field label="Contact link" hint="Optional"><input type="url" value={form.contact_url} maxLength={500} onChange={e => update("contact_url", e.target.value)} placeholder="Discord or Facebook link" className={inputClass} /></Field>
          </div>
          {error && <p role="alert" className="mt-5 rounded-xl border border-red-500/25 bg-red-500/[.08] px-4 py-3 text-sm text-red-300">{error}</p>}
          <footer className="mt-8 flex items-center justify-between border-t border-slate-800 pt-5">{modal ? <button type="button" onClick={close} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-white"><ArrowLeft className="size-4" />Cancel</button> : <Link href={teamId ? `/teams/${teamId}` : "/teams"} className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-white"><ArrowLeft className="size-4" />Back</Link>}<button disabled={submitting} className="group inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(37,99,235,.22)] transition hover:-translate-y-0.5 hover:bg-blue-500 disabled:opacity-60">{submitting ? <><Loader2 className="size-4 animate-spin" />Saving</> : <>{editing ? "Save changes" : "Save team"}<ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></>}</button></footer>
        </div>
      </div>
    </form>
  </div>;
}

function ServerSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <Select.Root value={value} onValueChange={next => next && onChange(next)}>
    <Select.Trigger className="mt-2 flex h-12 w-full items-center justify-between rounded-xl border border-slate-700/80 bg-[#090f1a] px-4 text-left text-sm text-slate-100 outline-none transition hover:border-slate-600 data-[popup-open]:border-blue-400 data-[popup-open]:ring-4 data-[popup-open]:ring-blue-500/10"><span className="flex items-center gap-2.5"><Globe2 className="size-4 text-blue-400" /><Select.Value /></span><Select.Icon><ChevronDown className="size-4 text-slate-500 transition data-[popup-open]:rotate-180" /></Select.Icon></Select.Trigger>
    <Select.Portal><Select.Positioner sideOffset={8} className="z-50 outline-none"><Select.Popup className="w-[var(--anchor-width)] origin-[var(--transform-origin)] overflow-hidden rounded-xl border border-slate-700 bg-[#101a2a] p-1.5 text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,.55)] transition data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"><Select.List>{servers.map(server => <Select.Item key={server.value} value={server.value} className="group grid cursor-default grid-cols-[1fr_20px] items-center rounded-lg px-3 py-2.5 outline-none transition data-[highlighted]:bg-blue-500/10"><span><Select.ItemText className="block text-sm font-semibold text-slate-200 group-data-[highlighted]:text-white">{server.label}</Select.ItemText><span className="mt-0.5 block text-[11px] text-slate-600 group-data-[highlighted]:text-slate-400">{server.note}</span></span><Select.ItemIndicator><Check className="size-4 text-blue-400" /></Select.ItemIndicator></Select.Item>)}</Select.List></Select.Popup></Select.Positioner></Select.Portal>
  </Select.Root>;
}
function SignalRow({ label, value }: { label: string; value: string }) { return <div><p className="font-mono text-[8px] uppercase tracking-[.14em] text-slate-700">{label}</p><p className="mt-1 truncate text-xs text-slate-400">{value}</p></div>; }
function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) { return <label className={labelClass}><span className="flex items-center gap-1.5">{label}{required && <span className="text-blue-400">*</span>}{hint && <span className="font-normal text-slate-600">{hint}</span>}</span>{children}</label>; }
