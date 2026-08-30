"use client";

import Image from "next/image";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Compass, LogOut, Plus, UserRound, UsersRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { RouteLoading } from "@/components/ui/route-loading";

const items = [
  { label: "Discover", icon: Compass, href: "/discover" },
  { label: "My teams", mobileLabel: "Teams", icon: UsersRound, href: "/teams" },
  { label: "Profile", icon: UserRound, href: "/profile" },
];

export function DiscoverBottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);
  async function navigate(href: string) {
    if (href === pathname || navigating) return;
    setNavigating(true);
    await minimumLoadingTime();
    router.push(href);
  }
  async function logout() {
    if (navigating) return;
    setNavigating(true);
    await Promise.all([createClient().auth.signOut(), minimumLoadingTime()]);
    router.push("/login");
  }
  return <>
    {navigating && <RouteLoading />}
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-slate-800/70 bg-[#090d15] lg:flex">
      <div className="flex h-full w-full flex-col px-6 py-7">
        <button onClick={() => navigate("/discover")} className="flex items-center gap-3 text-left">
          <span className="grid size-10 place-items-center overflow-hidden rounded-full border border-blue-400/30 bg-blue-500/10"><Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={36} height={36} className="size-9 object-contain" priority /></span>
          <span><span className="block font-interface text-sm font-semibold tracking-[.13em] text-slate-100">READYROOM</span><span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[.16em] text-slate-600">Competitive listings</span></span>
        </button>

        <nav aria-label="Primary navigation" className="mt-14">
          <ol className="space-y-1">{items.map((item, index) => <li key={item.label}><DesktopNavItem index={index + 1} label={item.label} active={isActive(pathname, item.label, item.href)} onClick={() => navigate(item.href)} /></li>)}</ol>
          <div className="mt-5 border-t border-slate-800/70 pt-5"><DesktopNavItem index={4} label="Create listing" active={pathname.startsWith("/create")} accent onClick={() => navigate("/create")} /></div>
        </nav>

        <div className="mt-auto border-t border-slate-800/70 pt-5">
          <div className="flex items-center gap-2 px-1 font-mono text-[8px] uppercase tracking-[.14em] text-slate-600"><span className="size-1.5 rounded-full bg-emerald-400" />ReadyRoom online</div>
          <button onClick={logout} className="mt-4 flex w-full items-center gap-3 px-1 py-2 text-xs text-slate-500 transition hover:text-slate-200"><LogOut className="size-3.5" />Sign out</button>
        </div>
      </div>
    </aside>

    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/80 bg-[#070b13]/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden"><div className="mx-auto grid h-14 max-w-xl grid-cols-4 items-center"><MobileNavItem {...items[0]} active={pathname === items[0].href} onClick={() => navigate(items[0].href)} /><MobileCreateItem active={pathname.startsWith("/create")} onClick={() => navigate("/create")} />{items.slice(1).map(item => <MobileNavItem key={item.label} {...item} active={pathname === item.href} onClick={() => navigate(item.href)} />)}</div></nav>
  </>;
}

function DesktopNavItem({ index, label, active, accent = false, onClick }: { index: number; label: string; active: boolean; accent?: boolean; onClick: () => void }) {
  return <button onClick={onClick} aria-current={active ? "page" : undefined} className={`group grid w-full grid-cols-[52px_24px_minmax(0,1fr)] items-center py-2.5 text-left transition ${active ? "text-white" : accent ? "text-blue-300" : "text-slate-400 hover:text-slate-100"}`}>
    <span className="relative h-px bg-slate-700 transition-colors group-hover:bg-slate-500"><span className={`absolute left-0 top-0 h-px transition-all ${active ? "w-full bg-blue-400" : "w-1/2 bg-slate-600 group-hover:w-full"}`} /></span>
    <span className={`text-right font-mono text-[11px] italic ${active ? "text-blue-400" : "text-slate-600 group-hover:text-slate-500"}`}>{String(index).padStart(2, "0")}</span>
    <span className={`ml-3 truncate font-interface text-[15px] font-medium tracking-[-.01em] ${active ? "text-white" : ""}`}>{label}</span>
  </button>;
}

function MobileNavItem({ label, mobileLabel, icon: Icon, active, onClick }: { label: string; mobileLabel?: string; icon: typeof Compass; href: string; active: boolean; onClick: () => void }) { return <button onClick={onClick} className={`flex min-w-14 flex-col items-center gap-1 px-1 py-1 text-[10px] ${active ? "text-white" : "text-slate-500"}`}><Icon className="size-5" /><span>{mobileLabel ?? label}</span></button>; }
function MobileCreateItem({ active, onClick }: { active: boolean; onClick: () => void }) { return <button onClick={onClick} aria-label="Create listing" className={`flex min-w-14 flex-col items-center gap-1 px-1 py-1 text-[10px] ${active ? "text-white" : "text-blue-300"}`}><span className={`grid size-6 place-items-center rounded-full border ${active ? "border-blue-300 bg-blue-500" : "border-blue-500/50 bg-blue-500/10"}`}><Plus className="size-4" /></span><span>Create</span></button>; }
function isActive(pathname: string, label: string, href: string) { if (label === "Discover") return pathname === "/discover"; if (label === "My teams") return pathname.startsWith("/teams"); if (label === "Profile") return pathname.startsWith("/profile"); return pathname === href && false; }
function minimumLoadingTime() { return new Promise(resolve => window.setTimeout(resolve, 3000)); }
