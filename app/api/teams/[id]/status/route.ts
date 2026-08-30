import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  let body: { is_active?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (typeof body.is_active !== "boolean") return NextResponse.json({ error: "Choose an active or inactive status." }, { status: 400 });
  const { data, error } = await supabase.from("saved_teams").update({ is_active: body.is_active }).eq("id", id).eq("owner_id", user.id).select("id, is_active").maybeSingle();
  if (error) return NextResponse.json({ error: "We couldn't update this team's status." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Saved team not found." }, { status: 404 });
  return NextResponse.json({ ok: true, team: data });
}
