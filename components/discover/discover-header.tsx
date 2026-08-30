"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Plus, Search, SlidersHorizontal } from "lucide-react";
import { motion } from "framer-motion";

const tabs = ["All", "Scrims"];
const servers = ["all", "global", "garena", "china", "vietnam", "korea"];

export function DiscoverHeader({ activeTab, onTabChange, query, onQueryChange, server, onServerChange }: { activeTab: string; onTabChange: (tab: string) => void; query: string; onQueryChange: (query: string) => void; server: string; onServerChange: (server: string) => void }) {
  return <header className="border-b border-slate-800/70 bg-[#050b13]/95 px-5 pt-5 backdrop-blur-xl sm:px-7 lg:px-8 lg:pt-7">
    <div className="mx-auto max-w-6xl">
      <div className="flex items-start justify-between gap-5">
        <div><div className="flex items-center gap-2 lg:hidden"><Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={28} height={28} className="size-7 object-contain" /><span className="font-interface text-[11px] font-bold tracking-[.12em]">READYROOM</span></div><h1 className="mt-4 font-interface text-3xl font-semibold tracking-[-.045em] text-slate-50 lg:mt-0 lg:text-4xl">Discover</h1><p className="mt-1.5 text-xs text-slate-500">Find active Scrim opportunities from the CODM community.</p></div>
        <Link href="/create" className="inline-flex h-10 shrink-0 items-center gap-2 rounded bg-blue-600 px-4 text-xs font-bold text-white transition hover:bg-blue-500"><Plus className="size-4" /><span className="hidden sm:inline">Create</span></Link>
      </div>
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <nav className="flex gap-6">{tabs.map(tab => <button key={tab} onClick={() => onTabChange(tab)} className={`relative pb-3 text-xs transition ${activeTab === tab ? "font-semibold text-blue-400" : "text-slate-500 hover:text-slate-300"}`}>{tab}{activeTab === tab && <motion.span layoutId="discover-tab" className="absolute inset-x-0 bottom-0 h-px bg-blue-500" />}</button>)}</nav>
        <label className="flex h-9 flex-1 items-center gap-2 rounded border border-slate-800 bg-[#07101a] px-3 text-slate-600 lg:max-w-sm"><Search className="size-3.5" /><input value={query} onChange={event => onQueryChange(event.target.value)} aria-label="Search Scrim listings" placeholder="Search teams, clans, or notes..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-700" /></label>
      </div>
      <div className="flex items-center gap-2 border-t border-slate-800/60 py-3">
        <span className="inline-flex h-8 items-center rounded border border-slate-800 bg-[#07101a] px-3 font-mono text-[9px] uppercase tracking-[.12em] text-slate-500">Latest</span>
        <label className="relative inline-flex h-8 items-center gap-2 rounded border border-slate-800 bg-[#07101a] px-3 text-xs text-slate-400"><select aria-label="Filter by server" value={server} onChange={event => onServerChange(event.target.value)} className="appearance-none bg-transparent pr-5 outline-none">{servers.map(value => <option key={value} value={value}>{value === "all" ? "All servers" : value[0].toUpperCase() + value.slice(1)}</option>)}</select><ChevronDown className="pointer-events-none absolute right-2 size-3" /></label>
        <span className="ml-auto inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[.12em] text-slate-600"><SlidersHorizontal className="size-3" />Live filters</span>
      </div>
    </div>
  </header>;
}
