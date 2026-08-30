import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SERVERS = new Set(["global", "garena", "china", "vietnam", "korea"]);
const CATEGORIES = new Set(["mixed", "boys", "girls"]);
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
type RawSlot = { scheduled_at?: unknown; category?: unknown; ruleset?: unknown; details?: unknown };
type RawTeam = { saved_team_id?: unknown; name?: unknown; clan_name?: unknown; server?: unknown; country_code?: unknown; region?: unknown; contact_url?: unknown; slots?: unknown };
type ReadSlot = { id: string; scheduled_at: string; category: string; ruleset: string; details: string; status: string };
type ReadTeam = { id: string; name: string; clan_name: string | null; server: string; country_code: string | null; region: string | null; contact_url: string | null; position: number; scrim_slots: ReadSlot[] };
type ReadListing = { scrim_teams: ReadTeam[] };
type ReadPost = { id: string; author_id: string; caption: string | null; scrim_listings: ReadListing | ReadListing[] };

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select("id, author_id, caption, scrim_listings!inner(scrim_teams(id, name, clan_name, server, country_code, region, contact_url, position, scrim_slots(id, scheduled_at, category, ruleset, details, status)))").eq("type", "scrim").eq("status", "published").order("created_at", { ascending: false }).limit(20);
  if (error) return NextResponse.json({ error: "We couldn't load Scrim listings. Please try again." }, { status: 500 });
  const rawPosts = (data ?? []) as unknown as ReadPost[];
  const authorIds = [...new Set(rawPosts.map(post => post.author_id))];
  const { data: profiles } = authorIds.length ? await supabase.from("profiles").select("id, username, avatar_url").in("id", authorIds) : { data: [] };
  const authors = new Map((profiles ?? []).map(profile => [profile.id, profile]));
  const posts = rawPosts.flatMap(post => {
    const listing = Array.isArray(post.scrim_listings) ? post.scrim_listings[0] : post.scrim_listings;
    if (!listing) return [];
    const author = authors.get(post.author_id);
    return [{ id: post.id, caption: post.caption, author: { id: post.author_id, username: author?.username ?? "player", avatarUrl: author?.avatar_url ?? null }, teams: [...(listing.scrim_teams ?? [])].sort((a, b) => a.position - b.position).map(team => ({ id: team.id, name: team.name, clan: team.clan_name, server: team.server, location: team.region || team.country_code, contactUrl: team.contact_url, slots: [...(team.scrim_slots ?? [])].sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()).map(slot => ({ id: slot.id, scheduledAt: slot.scheduled_at, category: slot.category, ruleset: slot.ruleset, details: slot.details, status: slot.status })) })) }];
  });
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in to publish." }, { status: 401 });
  let body: { caption?: unknown; teams?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const caption = text(body.caption);
  if (caption.length > 500) return NextResponse.json({ error: "Scrim note must be 500 characters or less." }, { status: 400 });
  if (!Array.isArray(body.teams) || body.teams.length < 1 || body.teams.length > 6) return NextResponse.json({ error: "Add between 1 and 6 teams." }, { status: 400 });

  const teams = [];
  for (const raw of body.teams as RawTeam[]) {
    const name = text(raw.name), clanName = text(raw.clan_name), server = text(raw.server).toLowerCase();
    const countryCode = text(raw.country_code).toUpperCase(), region = text(raw.region), contactUrl = text(raw.contact_url);
    if (name.length < 2 || name.length > 60) return NextResponse.json({ error: "Every team name must be 2–60 characters." }, { status: 400 });
    if (clanName.length > 60 || !SERVERS.has(server) || (countryCode && !/^[A-Z]{2}$/.test(countryCode)) || region.length > 80) return NextResponse.json({ error: `${name} has invalid team details.` }, { status: 400 });
    if (contactUrl.length > 500) return NextResponse.json({ error: `${name}'s contact link is too long.` }, { status: 400 });
    if (contactUrl) { try { const url = new URL(contactUrl); if (!new Set(["http:", "https:"]).has(url.protocol)) throw new Error(); } catch { return NextResponse.json({ error: `${name} needs a valid contact link.` }, { status: 400 }); } }
    if (!Array.isArray(raw.slots) || raw.slots.length < 1 || raw.slots.length > 6) return NextResponse.json({ error: `${name} needs between 1 and 6 slots.` }, { status: 400 });
    const slots = [];
    for (const rawSlot of raw.slots as RawSlot[]) {
      const scheduledAt = text(rawSlot.scheduled_at), category = text(rawSlot.category).toLowerCase(), ruleset = text(rawSlot.ruleset), details = text(rawSlot.details);
      const date = new Date(scheduledAt);
      if (!scheduledAt || Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) return NextResponse.json({ error: `${name} needs a valid future time for every slot.` }, { status: 400 });
      if (!CATEGORIES.has(category) || ruleset.length < 1 || ruleset.length > 40 || details.length > 300) return NextResponse.json({ error: `${name} has invalid slot details.` }, { status: 400 });
      slots.push({ scheduled_at: date.toISOString(), category, ruleset, details });
    }
    const savedTeamId = text(raw.saved_team_id);
    if (savedTeamId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(savedTeamId)) return NextResponse.json({ error: "Invalid saved team selection." }, { status: 400 });
    teams.push({ saved_team_id: savedTeamId || null, name, clan_name: clanName, server, country_code: countryCode, region, contact_url: contactUrl, slots });
  }
  const savedIds = teams.map(team => team.saved_team_id).filter((id): id is string => Boolean(id));
  if (savedIds.length) {
    const { data: ownedTeams } = await supabase.from("saved_teams").select("id").in("id", savedIds).eq("owner_id", user.id).eq("is_active", true);
    if (new Set(ownedTeams?.map(team => team.id)).size !== new Set(savedIds).size) return NextResponse.json({ error: "One of the selected saved teams is unavailable." }, { status: 403 });
  }
  const { data, error } = await supabase.rpc("create_scrim_listing", { p_caption: caption, p_teams: teams });
  if (error) return NextResponse.json({ error: "We couldn't publish your Scrim listing. Your form is still here—please try again." }, { status: 500 });
  return NextResponse.json({ ok: true, post_id: data }, { status: 201 });
}
