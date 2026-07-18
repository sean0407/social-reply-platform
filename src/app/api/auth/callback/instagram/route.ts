import { NextRequest, NextResponse } from "next/server";
import { exchangeInstagramCode, InstagramClient } from "@/lib/platforms/instagram";
import { createAdminClient } from "@/lib/db/supabase-admin";
import crypto from "crypto";

/**
 * Meta OAuth callback.
 * Exchanges code for access token, fetches account info, stores in DB.
 */
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/accounts?error=${encodeURIComponent(error)}`, process.env.NEXT_PUBLIC_APP_URL)
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/accounts?error=no_code", process.env.NEXT_PUBLIC_APP_URL)
    );
  }

  // Verify state
  const storedState = req.cookies.get("ig_oauth_state")?.value;
  const userId = req.cookies.get("ig_oauth_user")?.value;

  if (!state || !storedState || state !== storedState || !userId) {
    return NextResponse.redirect(
      new URL("/accounts?error=invalid_state", process.env.NEXT_PUBLIC_APP_URL)
    );
  }

  try {
    // Exchange code for access token
    const tokenResult = await exchangeInstagramCode(code);
    const accessToken = tokenResult.accessToken;

    // Get account info
    const client = new InstagramClient(accessToken);
    const accountInfo = await client.getAccountInfo();

    // Encrypt tokens before storing
    const encryptionKey = process.env.ENCRYPTION_KEY!;
    const encryptedAccessToken = encrypt(accessToken, encryptionKey);
    // (refresh token same as access token for long-lived IG tokens)
    const encryptedRefreshToken = encrypt(accessToken, encryptionKey);

    // Store in DB
    const adminClient = createAdminClient();
    const { error: dbError } = await adminClient.from("social_accounts").upsert(
      {
        user_id: userId,
        platform: "instagram",
        account_handle: accountInfo.username,
        account_id: accountInfo.id,
        access_token_encrypted: encryptedAccessToken,
        refresh_token_encrypted: encryptedRefreshToken,
        token_expires_at: new Date(
          Date.now() + tokenResult.expiresIn * 1000
        ).toISOString(),
      },
      { onConflict: "user_id,platform" }
    );

    if (dbError) {
      console.error("DB error storing IG account:", dbError);
      return NextResponse.redirect(
        new URL("/accounts?error=db_error", process.env.NEXT_PUBLIC_APP_URL)
      );
    }

    // Redirect back to accounts page with success
    const response = NextResponse.redirect(
      new URL("/accounts?connected=instagram", process.env.NEXT_PUBLIC_APP_URL)
    );
    response.cookies.delete("ig_oauth_state");
    response.cookies.delete("ig_oauth_user");
    return response;
  } catch (err: any) {
    console.error("Instagram OAuth error:", err);
    return NextResponse.redirect(
      new URL(`/accounts?error=${encodeURIComponent(err.message)}`, process.env.NEXT_PUBLIC_APP_URL)
    );
  }
}

/**
 * AES-256-GCM encryption for access tokens at rest.
 */
function encrypt(plaintext: string, keyHex: string): string {
  const key = Buffer.from(keyHex, "hex");
  if (key.length !== 32) {
    throw new Error("ENCRYPTION_KEY must be 32 bytes (64 hex chars)");
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, encrypted]).toString("base64");
}
