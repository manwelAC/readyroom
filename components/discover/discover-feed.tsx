"use client";

import { useEffect, useState } from "react";
import { DiscoverBottomNav } from "./discover-bottom-nav";
import { DiscoverHeader } from "./discover-header";
import { ScrimPost } from "./scrim-post";
import type { ScrimPostData } from "./discover-types";

export function DiscoverFeed() {
  const [activeFilter, setActiveFilter] = useState("For you");
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<ScrimPostData[]>([]);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/posts/scrims", { signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "We couldn't load the latest listings.");
        setPosts(result.posts ?? []);
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(caught instanceof Error ? caught.message : "We couldn't load the latest listings.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadPosts();
    return () => controller.abort();
  }, [reloadKey]);

  const visiblePosts = activeFilter === "For you" || activeFilter === "Scrims" ? posts : [];
  return <main className="discover-environment relative min-h-dvh overflow-hidden text-white"><DiscoverHeader activeFilter={activeFilter} onFilterChange={setActiveFilter} /><section className="feed-scroll h-dvh overflow-y-auto overscroll-y-contain pb-24 pt-24 sm:pt-28 lg:pl-60 lg:pt-36"><div className="mx-auto hidden max-w-5xl pb-3 pt-8 lg:block"><h2 className="font-interface text-lg font-semibold text-slate-200">Latest opportunities</h2></div>{loading ? <DiscoverSkeleton /> : error ? <DiscoverError message={error} onRetry={() => setReloadKey(value => value + 1)} /> : visiblePosts.length ? visiblePosts.map(post => <ScrimPost key={post.id} post={post} />) : <DiscoverEmpty category={activeFilter} />}</section><DiscoverBottomNav /></main>;
}

function DiscoverEmpty({ category }: { category: string }) {
  const scrimView = category === "For you" || category === "Scrims";
  return <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-0"><div className="border-y border-slate-800/80 py-12"><p className="font-interface text-lg font-semibold text-slate-200">{scrimView ? "No Scrim listings yet." : `No ${category.toLowerCase()} promotions yet.`}</p><p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{scrimView ? "Publish the first available room and it will appear here." : "This listing category will appear here once its Create flow is available."}</p></div></div>;
}

function DiscoverError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-0"><div className="border-y border-red-500/20 py-10"><p className="font-interface text-lg font-semibold text-slate-200">Listings could not be loaded.</p><p className="mt-2 text-sm text-slate-500">{message}</p><button onClick={onRetry} className="mt-5 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-blue-500 hover:text-white">Try again</button></div></div>;
}

function DiscoverSkeleton() {
  return <div aria-label="Loading listings" aria-live="polite" className="space-y-2 lg:space-y-0">{Array.from({ length: 3 }).map((_, index) => <article key={index} className="px-0 py-1 sm:px-4 lg:px-10 lg:py-3"><div className="mx-auto w-full max-w-5xl animate-pulse border-y border-slate-800/80 bg-[#0a101b]/85 px-5 py-6 sm:px-6 lg:rounded-2xl lg:border lg:p-8"><div className="flex items-center gap-3"><div className="size-11 shrink-0 rounded-full bg-slate-800" /><div className="flex-1"><div className="h-4 w-40 rounded bg-slate-800" /><div className="mt-2 h-2.5 w-28 rounded bg-slate-900" /></div></div><div className="my-7 h-4 w-3/5 max-w-lg rounded bg-slate-800/80" /><div className="border-t border-slate-800/80"><SkeletonSlot /><SkeletonSlot /></div><div className="mt-5 flex gap-5"><div className="h-3 w-16 rounded bg-slate-800" /><div className="h-3 w-20 rounded bg-slate-900" /></div></div></article>)}</div>;
}

function SkeletonSlot() {
  return <div className="grid grid-cols-[92px_minmax(0,1fr)_44px] items-center gap-4 border-b border-slate-800/80 py-4 sm:grid-cols-[120px_minmax(0,1fr)_52px] sm:gap-6"><div className="h-5 w-16 rounded bg-slate-800" /><div><div className="h-3 w-20 rounded bg-slate-800" /><div className="mt-2 h-2.5 w-28 rounded bg-slate-900" /></div><div className="h-2.5 w-10 justify-self-end rounded bg-slate-900" /></div>;
}
