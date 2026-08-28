import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  let body: { username?: unknown; bio?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const bio = typeof body.bio === "string" ? body.bio.trim() : "";

  if (!USERNAME_PATTERN.test(username)) {
    return NextResponse.json({ error: "Username must be 3–24 characters using lowercase letters, numbers, or underscores." }, { status: 400 });
  }
  if (bio.length > 160) return NextResponse.json({ error: "Bio must be 160 characters or less." }, { status: 400 });

  const { error } = await supabase.from("profiles").upsert({ id: user.id, username, bio: bio || null }, { onConflict: "id" });

  if (error?.code === "23505") return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
  if (error) return NextResponse.json({ error: "We couldn't save your profile. Please try again." }, { status: 500 });

  return NextResponse.json({ ok: true });
}
