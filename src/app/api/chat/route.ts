import { connection } from "next/server";
import { claude } from "@/lib/anthropic";
import { aiGate } from "@/lib/billing/gate";
import type { FaceShape } from "@/lib/products";
import {
  FACE_SHAPES,
  STYLIST_MODEL,
  buildSystemPrompt,
  mockStylist,
  parseRecommendation,
  sanitizeMessages,
  type StylistReply,
} from "@/lib/stylist";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const messages = sanitizeMessages(body?.messages);
  if (!messages.length || messages.at(-1)?.role !== "user") {
    return Response.json({ error: "Send at least one user message" }, { status: 400 });
  }
  const faceShape = FACE_SHAPES.includes(body.faceShape as FaceShape) ? (body.faceShape as FaceShape) : undefined;

  // Claude only for a signed-in user with an open AI session (free uses or a paid plan).
  const allowed = await aiGate(request, body);
  const sessionOk = allowed || !body.session;
  if (!allowed) return Response.json({ ...mockStylist(messages), sessionOk });

  try {
    const res = await claude().messages.create({
      model: STYLIST_MODEL,
      max_tokens: 2000,
      output_config: { effort: "low" },
      system: buildSystemPrompt(faceShape),
      messages,
    });
    const text = res.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    const payload: StylistReply = { ...parseRecommendation(text), mode: "ai" };
    return Response.json({ ...payload, sessionOk });
  } catch (err) {
    console.error("[stylist] Claude request failed, using demo stylist:", err);
    return Response.json({ ...mockStylist(messages), fallback: true, sessionOk });
  }
}

export async function GET() {
  await connection();
  return Response.json({ ai: Boolean(process.env.ANTHROPIC_API_KEY), model: STYLIST_MODEL });
}
