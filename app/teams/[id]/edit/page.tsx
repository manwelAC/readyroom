import { notFound, redirect } from "next/navigation";
import { CreateTeamForm } from "@/components/create/create-team-form";
import { createClient } from "@/lib/supabase/server";

export default async function EditTeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: team } = await supabase.from("saved_teams").select("id, name, clan_name, server, country_code, region, contact_url").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!team) notFound();
  return <section className="create-team-screen relative grid min-h-dvh place-items-center overflow-hidden bg-[#070b13] px-4 py-8 sm:px-8 sm:py-14"><div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(37,99,235,.14),transparent_42%)]" /><CreateTeamForm teamId={team.id} initialValues={{ name: team.name, clan_name: team.clan_name ?? "", server: team.server, country_code: team.country_code ?? "", region: team.region ?? "", contact_url: team.contact_url ?? "" }} /></section>;
}
