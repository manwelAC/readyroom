"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Bell, ChevronDown, Search, SlidersHorizontal } from "lucide-react";

const contentTypes = ["For you", "Scrims", "Tournaments", "Clans"];
const quickFilters = ["All servers", "Any region", "Any time"];

export function DiscoverHeader({ activeFilter, onFilterChange }: { activeFilter: string; onFilterChange: (filter: string) => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-slate-800/80 bg-[#070b13]/95 px-5 pt-4 backdrop-blur-xl sm:px-8 lg:pl-60 lg:pt-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-xs font-bold tracking-[.2em] lg:hidden">
            <span className="grid size-9 place-items-center rounded-full border border-blue-500/30 bg-blue-500/10"><Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={32} height={32} className="size-8 object-contain" priority /></span>
            READYROOM
          </div>
          <div className="hidden min-w-52 lg:block">
            <h1 className="font-interface text-2xl font-semibold tracking-[-.035em] text-white">Discover</h1>
          </div>
          <label className="hidden h-11 max-w-xl flex-1 items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 text-slate-500 transition focus-within:border-blue-500/60 focus-within:text-slate-300 lg:flex">
            <Search className="size-4 shrink-0" />
            <input aria-label="Search listings" placeholder="Search teams, clans, tournaments..." className="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600" />
            <span className="font-mono text-[9px] tracking-wider text-slate-700">⌘ K</span>
          </label>
          <div className="ml-auto flex items-center gap-1">
            <button aria-label="Search" className="grid size-10 place-items-center rounded-full text-slate-400 transition hover:bg-white/[.05] hover:text-white lg:hidden"><Search className="size-5" /></button>
            <button aria-label="Notifications" className="relative grid size-10 place-items-center rounded-full text-slate-400 transition hover:bg-white/[.05] hover:text-white"><Bell className="size-[18px]" /><span className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-blue-400" /></button>
          </div>
        </div>

        <div className="mt-4 flex items-end justify-between gap-6">
          <nav className="flex min-w-0 items-center gap-5 overflow-x-auto scrollbar-none">
            {contentTypes.map((filter) => <button key={filter} onClick={() => onFilterChange(filter)} className={`relative shrink-0 pb-3 text-sm transition-colors ${activeFilter === filter ? "font-semibold text-white" : "text-slate-500 hover:text-slate-300"}`}>{filter}{activeFilter === filter && <motion.span layoutId="active-filter" className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-400" />}</button>)}
          </nav>
          <div className="hidden items-center gap-2 pb-2 lg:flex">
            {quickFilters.map((filter) => <button key={filter} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/50 px-3 text-xs text-slate-400 transition hover:border-slate-700 hover:text-slate-200">{filter}<ChevronDown className="size-3" /></button>)}
            <button aria-label="More filters" className="grid size-8 place-items-center rounded-lg border border-slate-800 text-slate-400 transition hover:border-slate-700 hover:text-white"><SlidersHorizontal className="size-3.5" /></button>
          </div>
        </div>
      </div>
    </header>
  );
}
