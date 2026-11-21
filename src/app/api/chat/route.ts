import Anthropic from "@anthropic-ai/sdk";
import { connection } from "next/server";
import {
  STYLIST_MODEL,
  buildSystemPrompt,
  mockStylist,
  parseRecommendation,
  sanitizeMessages,
  type StylistReply,
} from "@/lib/stylist";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const messages = sanitizeMessages((body as { messages?: unknown })?.messages);
  if (!messages.length || messages.at(-1)?.role !== "user") {
    return Response.json({ error: "Send at least one user message" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return Response.json(mockStylist(messages));

  try {
    const client = new Anthropic({ apiKey });
    const res = await client.messages.create({
      model: STYLIST_MODEL,
      max_tokens: 600,
      system: buildSystemPrompt(),
      messages,
    });
    const text = res.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    const parsed = parseRecommendation(text);
    const payload: StylistReply = { ...parsed, mode: "ai" };
    return Response.json(payload);
  } catch (err) {
    console.error("[stylist] Claude request failed, using demo stylist:", err);
    return Response.json({ ...mockStylist(messages), fallback: true });
  }
}

export async function GET() {
  await connection();
  return Response.json({ ai: Boolean(process.env.ANTHROPIC_API_KEY), model: STYLIST_MODEL });
}
