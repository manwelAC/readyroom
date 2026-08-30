import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown, Plus, Search, UsersRound, X } from "lucide-react";
import { DiscoverBottomNav } from "@/components/discover/discover-bottom-nav";
import { TeamActions } from "@/components/teams/team-actions";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 10;
const SERVERS = ["global", "garena", "china", "vietnam", "korea"];
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function TeamsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = single(params.q).trim().slice(0, 60);
  const status = ["active", "inactive"].includes(single(params.status)) ? single(params.status) : "all";
  const server = SERVERS.includes(single(params.server)) ? single(params.server) : "all";
  const requestedPage = Math.max(1, Number.parseInt(single(params.page), 10) || 1);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const columns = "id, name, clan_name, server, country_code, region, is_active, updated_at";
  const { data: mobileTeams } = await supabase.from("saved_teams").select(columns).order("is_active", { ascending: false }).order("updated_at", { ascending: false });
  let desktopQuery = supabase.from("saved_teams").select(columns, { count: "exact" });
  if (search) desktopQuery = desktopQuery.ilike("name", `%${search}%`);
  if (status !== "all") desktopQuery = desktopQuery.eq("is_active", status === "active");
  if (server !== "all") desktopQuery = desktopQuery.eq("server", server);
  const countQuery = await desktopQuery.order("updated_at", { ascending: false }).range((requestedPage - 1) * PAGE_SIZE, requestedPage * PAGE_SIZE - 1);
  const total = countQuery.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  let desktopTeams = countQuery.data ?? [];
  if (page !== requestedPage) {
    let corrected = supabase.from("saved_teams").select(columns);
    if (search) corrected = corrected.ilike("name", `%${search}%`);
    if (status !== "all") corrected = corrected.eq("is_active", status === "active");
    if (server !== "all") corrected = corrected.eq("server", server);
    const { data } = await corrected.order("updated_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
    desktopTeams = data ?? [];
  }
  const filtered = Boolean(search || status !== "all" || server !== "all");

  return <main className="discover-environment min-h-dvh bg-[#070b13] pb-24 text-white lg:pl-60 lg:pb-0">
    <DiscoverBottomNav />
    <header className="border-b border-slate-800/80 px-5 py-4 sm:px-8 lg:py-7"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full border border-blue-500/30 bg-blue-500/10 lg:hidden"><Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={32} height={32} className="size-8 object-contain" priority /></span><div><h1 className="font-interface text-xl font-semibold tracking-[-.03em] sm:text-2xl">My teams</h1><p className="mt-1 hidden text-sm text-slate-500 sm:block">Active teams are available when creating a Scrim.</p></div></div><Link href="/create/team" className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500"><Plus className="size-4" /><span className="hidden sm:inline">Create team</span><span className="sm:hidden">New</span></Link></div></header>
    <MobileTeamList teams={mobileTeams ?? []} />
    <section className="mx-auto hidden max-w-6xl px-8 py-9 lg:block">
      <form method="get" className="grid grid-cols-[minmax(260px,1fr)_180px_180px_auto] gap-3" role="search">
        <label className="relative"><span className="sr-only">Search teams</span><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-600" /><input type="search" name="q" defaultValue={search} maxLength={60} placeholder="Search by team name, then press Enter" className="h-11 w-full rounded-xl border border-slate-700/80 bg-[#090f1a] pl-10 pr-4 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" /></label>
        <FilterSelect name="status" value={status} label="Status" options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
        <FilterSelect name="server" value={server} label="Server" options={[{ value: "all", label: "All servers" }, ...SERVERS.map(value => ({ value, label: titleCase(value) }))]} />
        <button className="h-11 rounded-xl border border-blue-500/40 bg-blue-500/10 px-5 text-sm font-semibold text-blue-300 hover:bg-blue-500/20">Apply filters</button>
      </form>
      <div className="mt-5 flex items-center justify-between"><p className="text-xs text-slate-500">{total ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} of ${total} teams` : "No teams found"}</p>{filtered && <Link href="/teams" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-white"><X className="size-3.5" />Clear search and filters</Link>}</div>
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#090f1a]/80">
        {desktopTeams.length ? <table className="w-full table-fixed border-collapse text-left"><thead className="border-b border-slate-800 bg-[#0b1320]"><tr className="font-mono text-[9px] uppercase tracking-[.14em] text-slate-600"><th className="w-[32%] px-5 py-3.5 font-medium">Team</th><th className="w-[16%] px-4 py-3.5 font-medium">Server</th><th className="w-[19%] px-4 py-3.5 font-medium">Location</th><th className="w-[11%] px-4 py-3.5 font-medium">Status</th><th className="w-[22%] px-5 py-3.5 text-right font-medium">Actions</th></tr></thead><tbody>{desktopTeams.map(team => <tr key={team.id} className="border-b border-slate-800/80 last:border-0 hover:bg-blue-500/[.035]"><td className="px-5 py-4"><Link href={`/teams/${team.id}`} className="flex min-w-0 items-center gap-3"><span className={`grid size-9 shrink-0 place-items-center rounded-lg font-interface text-xs font-bold ${team.is_active ? "bg-blue-500/10 text-blue-400" : "bg-slate-800 text-slate-500"}`}>{team.name[0]?.toUpperCase()}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-100 hover:text-blue-300">{team.name}</span><span className="mt-0.5 block truncate text-xs text-slate-600">{team.clan_name || "Independent"}</span></span></Link></td><td className="px-4 py-4 text-sm text-slate-300">{titleCase(team.server)}</td><td className="px-4 py-4"><p className="truncate text-sm text-slate-400">{team.region || team.country_code || "Not set"}</p></td><td className="px-4 py-4"><Status active={team.is_active} /></td><td className="px-5 py-4"><TeamActions id={team.id} name={team.name} active={team.is_active} compact /></td></tr>)}</tbody></table> : <FilteredEmpty filtered={filtered} />}
      </div>
      {desktopTeams.length > 0 && <Pagination page={page} totalPages={totalPages} search={search} status={status} server={server} />}
    </section>
  </main>;
}

type TeamRow = { id: string; name: string; clan_name: string | null; server: string; country_code: string | null; region: string | null; is_active: boolean; updated_at: string };
function MobileTeamList({ teams }: { teams: TeamRow[] }) { return <section className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:hidden">{teams.length ? <div className="overflow-hidden border-y border-slate-800/80">{teams.map(team => <article key={team.id} className={`grid gap-4 border-b border-slate-800/80 py-5 last:border-0 ${team.is_active ? "" : "opacity-70"}`}><Link href={`/teams/${team.id}`} className="flex min-w-0 items-center gap-4"><span className={`grid size-11 shrink-0 place-items-center rounded-xl font-interface text-sm font-bold ${team.is_active ? "bg-blue-500/10 text-blue-400" : "bg-slate-800 text-slate-500"}`}>{team.name[0]?.toUpperCase()}</span><div className="min-w-0"><div className="flex items-center gap-2"><h2 className="truncate font-interface font-semibold">{team.name}</h2><Status active={team.is_active} /></div><p className="mt-1 truncate text-xs text-slate-500">{titleCase(team.server)}{team.region ? ` · ${team.region}` : team.country_code ? ` · ${team.country_code}` : ""}</p></div></Link><div className="flex items-center justify-between border-t border-slate-800/70 pt-4">{team.is_active ? <Link href={`/create/scrim?team=${team.id}`} className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300">Use for Scrim<ArrowRight className="size-4" /></Link> : <span className="text-xs text-slate-600">Hidden from Scrim creation</span>}<TeamActions id={team.id} name={team.name} active={team.is_active} compact /></div></article>)}</div> : <BaseEmpty />}</section>; }
function FilterSelect({ name, value, label, options }: { name: string; value: string; label: string; options: { value: string; label: string }[] }) { return <label className="relative"><span className="sr-only">{label}</span><select name={name} defaultValue={value} className="h-11 w-full appearance-none rounded-xl border border-slate-700/80 bg-[#090f1a] px-4 pr-9 text-sm text-slate-300 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10">{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-600" /></label>; }
function Pagination({ page, totalPages, search, status, server }: { page: number; totalPages: number; search: string; status: string; server: string }) { return <nav aria-label="Team list pagination" className="mt-5 flex items-center justify-between"><p className="font-mono text-[10px] uppercase tracking-[.12em] text-slate-600">Page {page} of {totalPages}</p><div className="flex gap-2"><PageLink page={page - 1} disabled={page === 1} search={search} status={status} server={server}><ArrowLeft className="size-4" />Previous</PageLink><PageLink page={page + 1} disabled={page === totalPages} search={search} status={status} server={server}>Next<ArrowRight className="size-4" /></PageLink></div></nav>; }
function PageLink({ page, disabled, search, status, server, children }: { page: number; disabled: boolean; search: string; status: string; server: string; children: React.ReactNode }) { const query = new URLSearchParams(); if (search) query.set("q", search); if (status !== "all") query.set("status", status); if (server !== "all") query.set("server", server); query.set("page", String(page)); const classes = "inline-flex h-9 items-center gap-2 rounded-lg border border-slate-700 px-3 text-xs font-semibold"; return disabled ? <span aria-disabled="true" className={`${classes} cursor-not-allowed text-slate-700`}>{children}</span> : <Link href={`/teams?${query}`} className={`${classes} text-slate-400 hover:border-blue-500/50 hover:text-blue-300`}>{children}</Link>; }
function FilteredEmpty({ filtered }: { filtered: boolean }) { return <div className="px-6 py-16 text-center"><Search className="mx-auto size-5 text-slate-600" /><h2 className="mt-4 font-interface text-lg font-semibold text-slate-200">{filtered ? "No matching teams." : "No saved teams yet."}</h2><p className="mt-2 text-sm text-slate-500">{filtered ? "Try a different search or clear the filters." : "Create a reusable team preset to get started."}</p>{filtered ? <Link href="/teams" className="mt-5 inline-flex text-sm font-semibold text-blue-300">Clear filters</Link> : <Link href="/create/team" className="mt-5 inline-flex text-sm font-semibold text-blue-300">Create team</Link>}</div>; }
function BaseEmpty() { return <div className="border-y border-slate-800 py-12"><span className="grid size-11 place-items-center rounded-xl bg-blue-500/10 text-blue-400"><UsersRound className="size-5" /></span><h2 className="mt-5 font-interface text-xl font-semibold">Save your first team.</h2><p className="mt-2 text-sm text-slate-500">Add reusable team details for faster Scrim posting.</p><Link href="/create/team" className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg border border-blue-400/40 bg-blue-400/10 px-4 text-sm font-semibold text-blue-300"><Plus className="size-4" />Create a team</Link></div>; }
function Status({ active }: { active: boolean }) { return <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[8px] uppercase tracking-[.1em] ${active ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-500"}`}>{active ? "Active" : "Inactive"}</span>; }
function single(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] ?? "" : value ?? ""; }
function titleCase(value: string) { return value ? value[0].toUpperCase() + value.slice(1).toLowerCase() : value; }
