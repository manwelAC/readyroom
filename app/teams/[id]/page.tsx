import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Globe2, MapPin, Shield, UsersRound } from "lucide-react";
import { DiscoverBottomNav } from "@/components/discover/discover-bottom-nav";
import { TeamActions } from "@/components/teams/team-actions";
import { createClient } from "@/lib/supabase/server";

export default async function TeamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: team } = await supabase.from("saved_teams").select("id, name, clan_name, server, country_code, region, contact_url, created_at, updated_at").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!team) notFound();
  const location = [team.region, team.country_code].filter(Boolean).join(" · ") || "Not set";

  return <main className="discover-environment min-h-dvh bg-[#070b13] pb-24 text-white lg:pl-60 lg:pb-0"><DiscoverBottomNav /><section className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-12"><Link href="/teams" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-white"><ArrowLeft className="size-4" />My teams</Link><div className="mt-7 border-y border-slate-800 py-7 sm:py-10"><div className="flex flex-col gap-7 sm:flex-row sm:items-start sm:justify-between"><div className="flex min-w-0 items-center gap-4"><span className="grid size-16 shrink-0 place-items-center rounded-2xl border border-blue-400/20 bg-blue-500/10 font-interface text-2xl font-bold text-blue-300">{team.name[0]?.toUpperCase() || <UsersRound />}</span><div className="min-w-0"><p className="font-mono text-[10px] uppercase tracking-[.16em] text-blue-400">Saved team preset</p><h1 className="mt-1 truncate font-interface text-3xl font-semibold tracking-[-.04em] text-white">{team.name}</h1><p className="mt-1 text-sm text-slate-500">{team.clan_name || "Independent team"}</p></div></div><TeamActions id={team.id} name={team.name} /></div></div><div className="grid border-b border-slate-800 sm:grid-cols-3"><Detail icon={<Globe2 />} label="CODM server" value={titleCase(team.server)} /><Detail icon={<MapPin />} label="Location" value={location} /><Detail icon={<Shield />} label="Clan" value={team.clan_name || "None"} /></div>{team.contact_url && <div className="border-b border-slate-800 py-6"><p className="font-mono text-[10px] uppercase tracking-[.14em] text-slate-600">Contact link</p><a href={team.contact_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex max-w-full items-center gap-2 truncate text-sm text-blue-300 hover:text-blue-200">{team.contact_url}<ExternalLink className="size-3.5 shrink-0" /></a></div>}<div className="mt-8 flex flex-col gap-3 rounded-xl border border-blue-500/20 bg-blue-500/[.06] p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-interface font-semibold text-slate-100">Ready to find a match?</h2><p className="mt-1 text-sm text-slate-500">Start a Scrim post with these details pre-filled.</p></div><Link href={`/create/scrim?team=${team.id}`} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500">Use for Scrim<ArrowRight className="size-4" /></Link></div></section></main>;
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) { return <div className="flex items-start gap-3 border-b border-slate-800 py-6 last:border-0 sm:border-b-0 sm:border-r sm:px-6 sm:first:pl-0 sm:last:border-r-0"><span className="mt-0.5 text-blue-400 [&>svg]:size-4">{icon}</span><div><p className="font-mono text-[9px] uppercase tracking-[.14em] text-slate-600">{label}</p><p className="mt-1 text-sm font-medium text-slate-200">{value}</p></div></div>; }
function titleCase(value: string) { return value ? value[0].toUpperCase() + value.slice(1) : value; }
