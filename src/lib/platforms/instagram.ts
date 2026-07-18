/**
 * Instagram Graph API integration.
 * Uses Meta Business Account OAuth.
 * Docs: https://developers.facebook.com/docs/instagram-api
 */

const META_API_BASE = "https://graph.facebook.com/v21.0";

export interface InstagramOAuthResult {
  accessToken: string;
  userId: string;
  username: string;
  expiresIn: number;
}

export interface InstagramMedia {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url: string;
  permalink: string;
  thumbnail_url?: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
}

export class InstagramClient {
  constructor(private accessToken: string) {}

  /**
   * Get the authenticated user's Instagram Business account info.
   */
  async getAccountInfo(): Promise<{ id: string; username: string }> {
    const res = await fetch(
      `${META_API_BASE}/me?fields=id,username&access_token=${this.accessToken}`
    );
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Instagram API error: ${err}`);
    }
    return res.json();
  }

  /**
   * List the user's media (posts + reels).
   */
  async listMedia(limit = 25): Promise<InstagramMedia[]> {
    const res = await fetch(
      `${META_API_BASE}/me/media?fields=id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count&limit=${limit}&access_token=${this.accessToken}`
    );
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Instagram API error: ${err}`);
    }
    const data = await res.json();
    return data.data || [];
  }

  /**
   * Get comments on a specific media item.
   */
  async getComments(mediaId: string): Promise<
    Array<{ id: string; text: string; username: string; timestamp: string }>
  > {
    const res = await fetch(
      `${META_API_BASE}/${mediaId}/comments?fields=id,text,username,timestamp&access_token=${this.accessToken}`
    );
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Instagram API error: ${err}`);
    }
    const data = await res.json();
    return data.data || [];
  }

  /**
   * Reply to a comment.
   * Note: This replies to the comment as a public comment, not a DM.
   */
  async replyToComment(commentId: string, message: string): Promise<{ id: string }> {
    const res = await fetch(
      `${META_API_BASE}/${commentId}/replies?access_token=${this.accessToken}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      }
    );
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Instagram API error: ${err}`);
    }
    return res.json();
  }
}

/**
 * Build the Meta OAuth URL for Instagram Business login.
 * Required scopes: instagram_basic, instagram_manage_comments, pages_show_list
 */
export function buildInstagramOAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    redirect_uri: process.env.META_REDIRECT_URI!,
    state,
    scope: "instagram_basic,instagram_manage_comments,pages_show_list",
    response_type: "code",
  });
  return `https://www.facebook.com/v21.0/dialog/oauth?${params}`;
}

/**
 * Exchange OAuth code for access token.
 */
export async function exchangeInstagramCode(
  code: string
): Promise<InstagramOAuthResult> {
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    client_secret: process.env.META_APP_SECRET!,
    redirect_uri: process.env.META_REDIRECT_URI!,
    code,
  });

  const res = await fetch(
    `${META_API_BASE}/oauth/access_token?${params}`,
    { method: "POST" }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Meta OAuth error: ${err}`);
  }

  return res.json();
}
