import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/supabase-server";
import { decrypt, InstagramClient } from "@/lib/platforms/instagram-encrypted";
import { createAdminClient } from "@/lib/db/supabase-admin";

/**
 * Sync the user's Instagram posts into our DB.
 * Called from the dashboard "Refresh" button or on initial connect.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get the user's IG account
  const { data: account, error: accountError } = await supabase
    .from("social_accounts")
    .select("*")
    .eq("user_id", user.id)
    .eq("platform", "instagram")
    .single();

  if (accountError || !account) {
    return NextResponse.json({ error: "Instagram not connected" }, { status: 400 });
  }

  // Decrypt the access token
  const encryptionKey = process.env.ENCRYPTION_KEY!;
  const accessToken = decrypt(account.access_token_encrypted, encryptionKey);

  // Fetch posts from IG
  const igClient = new InstagramClient(accessToken);
  const media = await igClient.listMedia(25);

  // Upsert into our posts table
  const adminClient = createAdminClient();
  const upserts = media.map((m) => ({
    user_id: user.id,
    social_account_id: account.id,
    platform: "instagram",
    platform_post_id: m.id,
    caption: m.caption || null,
    media_url: m.media_url,
    permalink: m.permalink,
    posted_at: m.timestamp,
    likes: m.like_count || 0,
    comments_count: m.comments_count || 0,
  }));

  const { error: upsertError } = await adminClient
    .from("posts")
    .upsert(upserts, { onConflict: "user_id,platform,platform_post_id" });

  if (upsertError) {
    return NextResponse.json({ error: upsertError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, count: upserts.length });
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: posts, error } = await supabase
    .from("posts")
    .select("*")
    .eq("user_id", user.id)
    .order("posted_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ posts });
}
