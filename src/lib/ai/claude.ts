/**
 * Claude API integration for auto-reply generation.
 * Uses Anthropic SDK.
 */

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const SYSTEM_PROMPT = `You are a social media auto-reply assistant. Your job is to generate friendly, concise, on-brand replies to social media comments.

Rules:
- Keep replies under 280 characters
- Match the tone of the original post (casual, professional, friendly, etc.)
- Don't make up facts or prices the user hasn't authorized
- If the comment is a question you can't answer, politely defer ("DM us for details!")
- Don't use hashtags unless the user explicitly asks
- Avoid controversial topics
- If the comment is hostile or abusive, generate a calm, brief de-escalation reply

Return ONLY the reply text, no explanations.`;

/**
 * Generate a reply for a single comment.
 */
export async function generateReply(
  postCaption: string,
  commenterUsername: string,
  commentText: string,
  brandVoice: string = "friendly and approachable"
): Promise<string> {
  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 200,
    system: `${SYSTEM_PROMPT}\n\nBrand voice: ${brandVoice}`,
    messages: [
      {
        role: "user",
        content: `Post caption: "${postCaption}"\n\nComment from @${commenterUsername}: "${commentText}"\n\nGenerate a reply:`,
      },
    ],
  });

  const text = message.content[0];
  if (text.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }
  return text.text.trim();
}

/**
 * Classify comment intent (question / complaint / praise / spam / other).
 * Used to decide which auto-reply rule to apply.
 */
export async function classifyIntent(
  commentText: string
): Promise<"question" | "complaint" | "praise" | "spam" | "other"> {
  const message = await client.messages.create({
    model: "claude-3-haiku-20240307",
    max_tokens: 10,
    messages: [
      {
        role: "user",
        content: `Classify this comment's intent. Reply with ONE word from: question, complaint, praise, spam, other.\n\nComment: "${commentText}"`,
      },
    ],
  });

  const text = message.content[0];
  if (text.type !== "text") {
    return "other";
  }
  const intent = text.text.trim().toLowerCase();
  const valid = ["question", "complaint", "praise", "spam", "other"];
  return valid.includes(intent) ? (intent as any) : "other";
}
