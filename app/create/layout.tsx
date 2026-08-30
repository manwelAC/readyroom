import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DiscoverBottomNav } from "@/components/discover/discover-bottom-nav";

export default async function CreateLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return <main className="discover-environment min-h-dvh bg-[#050a12] text-white lg:pl-60"><DiscoverBottomNav hideMobile /><div className="relative z-10">{children}</div></main>;
}
