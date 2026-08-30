import Link from "next/link";
import { ArrowUpRight, Swords, Trophy, UsersRound } from "lucide-react";

const postTypes = [
  {
    href: "/create/scrim",
    label: "Find a scrim",
    description: "Share the times your team is available to play.",
    example: "“LFS tonight — 9 PM and 10 PM slots”",
    icon: Swords,
    tone: "border-blue-400/35 bg-blue-400/[.08] text-blue-300",
    available: true,
  },
  {
    href: "/create/clan-promotion",
    label: "Promote a clan",
    description: "Introduce your community or let players know you're recruiting.",
    example: "“Garena clan looking for active members”",
    icon: UsersRound,
    tone: "border-violet-400/25 bg-violet-400/[.07] text-violet-300",
    available: false,
  },
  {
    href: "/create/tournament",
    label: "Share a tournament",
    description: "Post tournament details and send players to registration.",
    example: "“Registration closes this Friday”",
    icon: Trophy,
    tone: "border-amber-400/25 bg-amber-400/[.07] text-amber-300",
    available: false,
  },
];

export default function CreatePage() {
  return <section className="mx-auto max-w-4xl px-5 py-9 sm:px-8 sm:py-14 lg:py-20"><header className="max-w-2xl"><p className="font-interface text-sm font-medium text-blue-400">Create a post</p><h1 className="mt-3 font-interface text-[clamp(2.25rem,6vw,4.25rem)] font-semibold leading-[1.02] tracking-[-.055em] text-slate-50">What would you like to share?</h1><p className="mt-4 max-w-xl text-[15px] leading-7 text-slate-400 sm:text-base">Choose the kind of opportunity you want the CODM community to discover.</p></header><div className="mt-9 overflow-hidden border-y border-slate-800 sm:mt-12">{postTypes.map(({ href, label, description, example, icon: Icon, tone, available }) => available ? <Link key={label} href={href} className="group grid grid-cols-[48px_minmax(0,1fr)_32px] items-center gap-4 border-b border-slate-800 px-1 py-5 transition last:border-b-0 hover:bg-white/[.025] sm:grid-cols-[56px_minmax(0,1fr)_44px] sm:gap-5 sm:px-4 sm:py-7"><span className={`grid size-12 place-items-center rounded-2xl border sm:size-14 ${tone}`}><Icon className="size-5 sm:size-[22px]" /></span><span className="min-w-0"><span className="block font-interface text-lg font-semibold tracking-[-.02em] text-white sm:text-xl">{label}</span><span className="mt-1 block text-sm leading-5 text-slate-400">{description}</span><span className="mt-2 hidden text-xs text-slate-600 sm:block">{example}</span></span><span className="grid size-8 place-items-center rounded-full border border-slate-800 text-slate-400 transition group-hover:border-blue-400/40 group-hover:bg-blue-400/[.08] group-hover:text-blue-300"><ArrowUpRight className="size-4" /></span></Link> : <div key={label} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-4 border-b border-slate-800 px-1 py-5 last:border-b-0 sm:grid-cols-[56px_minmax(0,1fr)_auto] sm:gap-5 sm:px-4 sm:py-7"><span className={`grid size-12 place-items-center rounded-2xl border opacity-60 sm:size-14 ${tone}`}><Icon className="size-5 sm:size-[22px]" /></span><span className="min-w-0"><span className="block font-interface text-lg font-semibold tracking-[-.02em] text-slate-300 sm:text-xl">{label}</span><span className="mt-1 block text-sm leading-5 text-slate-500">{description}</span><span className="mt-2 hidden text-xs text-slate-700 sm:block">{example}</span></span><span className="rounded-full bg-slate-900 px-2.5 py-1 text-[10px] font-medium text-slate-500">Soon</span></div>)}</div><p className="mt-6 max-w-lg text-xs leading-5 text-slate-600">Posts show the ReadyRoom account that published them. You can edit or close your own listings later.</p></section>;
}
