"use client";

import { useEffect, useMemo, useState } from "react";
import { DiscoverBottomNav } from "./discover-bottom-nav";
import { DiscoverHeader } from "./discover-header";
import { ScrimPost } from "./scrim-post";
import type { ScrimPostData } from "./discover-types";

export function DiscoverFeed() {
  const [activeTab, setActiveTab] = useState("All");
  const [query, setQuery] = useState("");
  const [server, setServer] = useState("all");
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<ScrimPostData[]>([]);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => { const controller = new AbortController(); async function load() { setLoading(true); setError(""); try { const response = await fetch("/api/posts/scrims", { signal: controller.signal }); const result = await response.json(); if (!response.ok) throw new Error(result.error || "We couldn't load the latest listings."); setPosts(result.posts ?? []); } catch (caught) { if (caught instanceof DOMException && caught.name === "AbortError") return; setError(caught instanceof Error ? caught.message : "We couldn't load the latest listings."); } finally { if (!controller.signal.aborted) setLoading(false); } } void load(); return () => controller.abort(); }, [reloadKey]);

  const visible = useMemo(() => { const term = query.trim().toLowerCase(); return posts.filter(post => (server === "all" || post.teams.some(team => team.server === server)) && (!term || post.author.username.toLowerCase().includes(term) || post.caption?.toLowerCase().includes(term) || post.teams.some(team => team.name.toLowerCase().includes(term) || team.clan?.toLowerCase().includes(term)))); }, [posts, query, server]);

  return <main className="discover-environment min-h-dvh bg-[#050a12] text-white lg:pl-60"><DiscoverBottomNav /><DiscoverHeader activeTab={activeTab} onTabChange={setActiveTab} query={query} onQueryChange={setQuery} server={server} onServerChange={setServer} /><section className="mx-auto max-w-5xl pb-24 lg:px-8 lg:pb-10">{loading ? <DiscoverSkeleton /> : error ? <DiscoverError message={error} onRetry={() => setReloadKey(value => value + 1)} /> : visible.length ? <div className="grid gap-4 px-4 py-4 sm:px-7 lg:px-0">{visible.map(post => <ScrimPost key={post.id} post={post} />)}</div> : <DiscoverEmpty filtered={Boolean(query || server !== "all")} />}</section></main>;
}

function DiscoverEmpty({ filtered }: { filtered: boolean }) { return <div className="px-5 py-20 sm:px-0"><p className="font-interface text-lg font-semibold text-slate-200">{filtered ? "No matching Scrim listings." : "No Scrim listings yet."}</p><p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{filtered ? "Try another search or server." : "Publish the first available Scrim and it will appear here."}</p></div>; }
function DiscoverError({ message, onRetry }: { message: string; onRetry: () => void }) { return <div className="px-5 py-16 sm:px-0"><p className="font-interface text-lg font-semibold text-slate-200">Listings could not be loaded.</p><p className="mt-2 text-sm text-slate-500">{message}</p><button onClick={onRetry} className="mt-5 rounded border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-blue-500">Try again</button></div>; }
function DiscoverSkeleton() { return <div className="grid gap-4 px-4 py-4 sm:px-7 lg:px-0 lg:pt-0">{Array.from({ length: 3 }, (_, index) => <div key={index} className="animate-pulse rounded-xl border border-slate-800 bg-[#08111d] p-5"><div className="h-2 w-20 bg-slate-800" /><div className="mt-3 h-5 w-48 rounded bg-slate-800" /><div className="mt-3 h-3 w-4/5 max-w-xl rounded bg-slate-900" /><div className="mt-5 h-16 rounded-lg bg-slate-900/70" /></div>)}</div>; }
