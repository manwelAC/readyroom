import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function CreateLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return <main className="discover-environment min-h-dvh bg-[#070b13] text-white"><header className="relative z-10 border-b border-slate-800/80 bg-[#070b13]/90"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8"><Link href="/discover" className="flex items-center gap-3 font-interface text-sm font-semibold tracking-[.16em] text-slate-100"><span className="grid size-9 place-items-center overflow-hidden rounded-full border border-blue-400/40 bg-[#0b1626]"><Image src="/assets/ready-room.logo.png" alt="ReadyRoom" width={32} height={32} className="size-8 object-contain" priority /></span>READYROOM</Link><Link href="/discover" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"><ArrowLeft className="size-4" />Back to Discover</Link></div></header><div className="relative z-10">{children}</div></main>;
}
