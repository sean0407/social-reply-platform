import { NextResponse } from "next/server";
import { buildInstagramOAuthUrl } from "@/lib/platforms/instagram";
import { createClient } from "@/lib/db/supabase-server";
import crypto from "crypto";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_APP_URL));
  }

  // Generate random state token to prevent CSRF
  const state = crypto.randomBytes(16).toString("hex");

  // Store state in a cookie so we can verify on callback
  const response = NextResponse.redirect(buildInstagramOAuthUrl(state));
  response.cookies.set("ig_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600, // 10 minutes
  });
  response.cookies.set("ig_oauth_user", user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
  });

  return response;
}
