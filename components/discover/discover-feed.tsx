"use client";

import { useEffect, useState } from "react";
import { DiscoverBottomNav } from "./discover-bottom-nav";
import { DiscoverHeader } from "./discover-header";
import { ScrimPost } from "./scrim-post";
import { scrimPosts } from "./discover-types";

export function DiscoverFeed() {
  const [activeFilter, setActiveFilter] = useState("For you");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 850);
    return () => window.clearTimeout(timer);
  }, []);

  return <main className="relative min-h-dvh overflow-hidden bg-[#070b13] text-white"><DiscoverHeader activeFilter={activeFilter} onFilterChange={setActiveFilter} /><section className="feed-scroll h-dvh snap-y snap-mandatory overflow-y-auto overscroll-y-contain pb-20 pt-24 sm:pt-28 lg:pl-52 lg:pt-24">{loading ? <DiscoverSkeleton /> : scrimPosts.map((post, index) => <ScrimPost key={post.team} post={post} index={index} />)}</section><DiscoverBottomNav /></main>;
}

function DiscoverSkeleton() {
  return <div className="animate-pulse px-5 pb-28 pt-32 sm:px-8 lg:flex lg:min-h-[calc(100dvh-6rem)] lg:items-center lg:px-16"><div className="mx-auto w-full max-w-3xl"><div className="flex items-center gap-3"><div className="size-11 rounded-full bg-slate-800" /><div><div className="h-3 w-32 rounded bg-slate-800" /><div className="mt-2 h-2 w-24 rounded bg-slate-900" /></div></div><div className="mt-8 h-5 w-3/4 max-w-md rounded bg-slate-800" /><div className="mt-8 space-y-3"><div className="h-16 rounded border-y border-slate-800 bg-slate-950/40" /><div className="h-16 rounded border-y border-slate-800 bg-slate-950/40" /></div><div className="mt-7 h-3 w-36 rounded bg-slate-900" /></div></div>;
}
