"use client";

import Image from "next/image";
import { Clock3, ExternalLink, Globe2, Radio, Shield, UsersRound } from "lucide-react";
import type { ScrimPostData } from "./discover-types";

export function ScrimPost({ post }: { post: ScrimPostData }) {
  const slots = post.teams.flatMap(team => team.slots.map(slot => ({ ...slot, team })));
  const first = post.teams[0];
  const contactUrl = post.teams.find(team => team.contactUrl)?.contactUrl;

  return <article className="group relative overflow-hidden rounded-xl border border-slate-800/90 bg-[#08111d] shadow-[0_20px_55px_rgba(0,0,0,.16)] transition hover:border-slate-700/90">
    <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-blue-500" />
    <div className="px-4 py-4 sm:px-5 sm:py-5">
      <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex min-w-0 items-center gap-2"><span className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-700 bg-slate-900 font-interface text-[9px] font-bold text-blue-300">{post.author.avatarUrl ? <Image src={post.author.avatarUrl} alt="" fill sizes="28px" className="object-contain" /> : post.author.username.slice(0, 1).toUpperCase()}</span><p className="truncate text-[10px] text-slate-500">Posted by <span className="font-semibold text-slate-300">@{post.author.username}</span></p></div>
        <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[.1em] text-emerald-400">Open</span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-full border border-blue-500/30 bg-blue-500/10 font-interface text-sm font-bold text-blue-300">{first?.name.slice(0, 1).toUpperCase()}</span><div className="min-w-0"><h2 className="truncate font-interface text-lg font-semibold tracking-[-.025em] text-slate-100">{first?.name || "Scrim listing"}{post.teams.length > 1 ? ` +${post.teams.length - 1}` : ""}</h2><p className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] text-slate-500"><Shield className="size-3" />{first?.clan || "Independent team"}</p></div></div>
      </div>
      {post.caption && <p className="mt-4 border-l border-slate-700 pl-3 text-sm leading-6 text-slate-400">{post.caption}</p>}
      <div className="mt-5 grid gap-2.5">{slots.map(slot => <div key={slot.id} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 rounded-lg border border-slate-800 bg-[#050b13] p-3 sm:grid-cols-[86px_minmax(0,1fr)_auto] sm:items-center sm:px-4"><time dateTime={slot.scheduledAt} className="border-r border-slate-800 pr-3"><span className="block font-interface text-sm font-semibold text-slate-100">{formatTime(slot.scheduledAt)}</span><span className="mt-1 block font-mono text-[8px] uppercase tracking-[.08em] text-slate-600">{formatDate(slot.scheduledAt)}</span></time><div className="min-w-0"><p className="truncate text-xs font-semibold text-blue-300">{titleCase(slot.category)} <span className="text-slate-700">/</span> {slot.ruleset}</p><p className="mt-1 truncate text-[10px] text-slate-500">{slot.team.name}{slot.details ? ` · ${slot.details}` : ""}</p></div><span className="col-start-2 mt-1 inline-flex w-fit items-center gap-1.5 font-mono text-[8px] uppercase tracking-[.1em] text-emerald-400 sm:col-auto sm:mt-0"><span className="size-1 rounded-full bg-emerald-400" />{slot.status}</span></div>)}</div>
    </div>
    <footer className="flex flex-col gap-4 border-t border-slate-800/80 bg-[#060d17] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-slate-500"><span className="inline-flex items-center gap-1.5"><Globe2 className="size-3.5" />{titleCase(first?.server || "")}{first?.location ? ` · ${first.location}` : ""}</span><span className="inline-flex items-center gap-1.5"><UsersRound className="size-3.5" />{post.teams.length} {post.teams.length === 1 ? "team" : "teams"}</span><span className="inline-flex items-center gap-1.5"><Radio className="size-3.5" />{slots.length} {slots.length === 1 ? "slot" : "slots"}</span><span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" />Upcoming</span></div>{contactUrl && <a href={contactUrl} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-blue-500/35 bg-blue-500/10 px-3 text-xs font-semibold text-blue-300 hover:bg-blue-500/20">Contact team<ExternalLink className="size-3.5" /></a>}</footer>
  </article>;
}

function formatTime(value: string) { return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(value)); }
function formatDate(value: string) { return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(value)); }
function titleCase(value: string) { return value ? value[0].toUpperCase() + value.slice(1) : ""; }
