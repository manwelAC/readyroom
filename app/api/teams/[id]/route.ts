import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SERVERS = new Set(["global", "garena", "china", "vietnam", "korea"]);
const value = (input: unknown) => typeof input === "string" ? input.trim() : "";

async function context(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { response: NextResponse.json({ error: "You must be signed in." }, { status: 401 }) };
  const { data: team } = await supabase.from("saved_teams").select("id").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!team) return { response: NextResponse.json({ error: "Saved team not found." }, { status: 404 }) };
  return { supabase, user };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await context(id);
  if (auth.response) return auth.response;
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const name = value(body.name), clanName = value(body.clan_name), server = value(body.server).toLowerCase();
  const countryCode = value(body.country_code).toUpperCase(), region = value(body.region), contactUrl = value(body.contact_url);
  if (name.length < 2 || name.length > 60) return NextResponse.json({ error: "Team name must be 2–60 characters." }, { status: 400 });
  if (clanName.length > 60) return NextResponse.json({ error: "Clan name must be 60 characters or less." }, { status: 400 });
  if (!SERVERS.has(server)) return NextResponse.json({ error: "Choose a supported CODM server." }, { status: 400 });
  if (countryCode && !/^[A-Z]{2}$/.test(countryCode)) return NextResponse.json({ error: "Use a two-letter country code, such as PH or US." }, { status: 400 });
  if (region.length > 80) return NextResponse.json({ error: "Region must be 80 characters or less." }, { status: 400 });
  if (contactUrl) { try { const url = new URL(contactUrl); if (!new Set(["http:", "https:"]).has(url.protocol)) throw new Error(); } catch { return NextResponse.json({ error: "Enter a valid contact link." }, { status: 400 }); } }

  const { error } = await auth.supabase!.from("saved_teams").update({ name, clan_name: clanName || null, server, country_code: countryCode || null, region: region || null, contact_url: contactUrl || null }).eq("id", id).eq("owner_id", auth.user!.id);
  if (error?.code === "23505") return NextResponse.json({ error: "You already have a saved team with that name." }, { status: 409 });
  if (error) return NextResponse.json({ error: "We couldn't update your saved team." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await context(id);
  if (auth.response) return auth.response;
  const { error } = await auth.supabase!.from("saved_teams").delete().eq("id", id).eq("owner_id", auth.user!.id);
  if (error) return NextResponse.json({ error: "We couldn't delete your saved team." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
