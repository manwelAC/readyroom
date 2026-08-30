import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SERVERS = new Set(["global", "garena", "china", "vietnam", "korea"]);
const value = (input: unknown) => typeof input === "string" ? input.trim() : "";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  const { data, error } = await supabase.from("saved_teams").select("id, name, clan_name, server, country_code, region, contact_url, is_active").eq("is_active", true).order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: "We couldn't load your saved teams." }, { status: 500 });
  return NextResponse.json({ teams: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const name = value(body.name);
  const clanName = value(body.clan_name);
  const server = value(body.server).toLowerCase();
  const countryCode = value(body.country_code).toUpperCase();
  const region = value(body.region);
  const contactUrl = value(body.contact_url);

  if (name.length < 2 || name.length > 60) return NextResponse.json({ error: "Team name must be 2–60 characters." }, { status: 400 });
  if (clanName.length > 60) return NextResponse.json({ error: "Clan name must be 60 characters or less." }, { status: 400 });
  if (!SERVERS.has(server)) return NextResponse.json({ error: "Choose a supported CODM server." }, { status: 400 });
  if (countryCode && !/^[A-Z]{2}$/.test(countryCode)) return NextResponse.json({ error: "Use a two-letter country code, such as PH or US." }, { status: 400 });
  if (region.length > 80) return NextResponse.json({ error: "Region must be 80 characters or less." }, { status: 400 });
  if (contactUrl) { try { const url = new URL(contactUrl); if (!new Set(["http:", "https:"]).has(url.protocol)) throw new Error(); } catch { return NextResponse.json({ error: "Enter a valid contact link." }, { status: 400 }); } }

  const { data, error } = await supabase.from("saved_teams").insert({ owner_id: user.id, name, clan_name: clanName || null, server, country_code: countryCode || null, region: region || null, contact_url: contactUrl || null }).select("id").single();
  if (error?.code === "23505") return NextResponse.json({ error: "You already have a saved team with that name." }, { status: 409 });
  if (error) return NextResponse.json({ error: "We couldn't save your team. Please try again." }, { status: 500 });
  return NextResponse.json({ ok: true, team_id: data.id }, { status: 201 });
}
