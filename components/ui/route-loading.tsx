import Image from "next/image";

export function RouteLoading({ label = "Loading your destination" }: { label?: string }) {
  return <div role="status" aria-live="polite" aria-label={label} className="fixed inset-0 z-[100] bg-[#070b13]/88 backdrop-blur-sm">
    <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-slate-900"><span className="route-loading-bar block h-full w-2/5 bg-blue-500 shadow-[0_0_16px_rgba(59,130,246,.75)]" /></div>
    <div className="grid h-full place-items-center px-6 pb-20 lg:pb-0">
      <div className="w-full max-w-xs text-center">
        <span className="route-loading-mark mx-auto grid size-14 place-items-center overflow-hidden rounded-full border border-blue-400/30 bg-blue-500/10"><Image src="/assets/ready-room.logo.png" alt="" width={48} height={48} className="size-12 object-contain" priority /></span>
        <p className="mt-5 font-interface text-sm font-semibold text-slate-200">{label}</p>
        <p className="mt-2 font-mono text-[9px] uppercase tracking-[.18em] text-blue-400/70">Syncing ReadyRoom</p>
        <div className="mx-auto mt-5 flex w-32 gap-1.5" aria-hidden="true"><span className="route-loading-segment h-1 flex-1 rounded-full bg-blue-500" /><span className="route-loading-segment h-1 flex-1 rounded-full bg-slate-800 [animation-delay:120ms]" /><span className="route-loading-segment h-1 flex-1 rounded-full bg-slate-800 [animation-delay:240ms]" /></div>
      </div>
    </div>
  </div>;
}
