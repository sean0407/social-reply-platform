import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/supabase-server";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Delete IG account record (and cascade-delete related posts/rules)
  const { error } = await supabase
    .from("social_accounts")
    .delete()
    .eq("user_id", user.id)
    .eq("platform", "instagram");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
