import { claude } from "@/lib/anthropic";
import { aiGate } from "@/lib/billing/gate";
import { getProduct, type FaceShape } from "@/lib/products";
import { REVIEW_SCHEMA, mockReview, parseImage, reviewSystemPrompt, sanitizeReview } from "@/lib/review";
import { FACE_SHAPES, STYLIST_MODEL } from "@/lib/stylist";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const image = parseImage(body.image);
  if (!image) return Response.json({ error: "Send a JPEG or PNG snapshot under 1.5 MB" }, { status: 400 });
  const worn = (Array.isArray(body.productIds) ? body.productIds : []).filter((id): id is string => typeof id === "string" && !!getProduct(id)).slice(0, 3);
  const shape = FACE_SHAPES.includes(body.faceShape as FaceShape) ? (body.faceShape as FaceShape) : undefined;

  // Claude only for a signed-in user with an open AI session (free uses or a paid plan).
  const allowed = await aiGate(request, body);
  const sessionOk = allowed || !body.session;
  if (!allowed) return Response.json({ ...mockReview(worn, shape), sessionOk });

  try {
    const res = await claude().messages.create({
      model: STYLIST_MODEL,
      max_tokens: 2500,
      system: reviewSystemPrompt(),
      output_config: { effort: "low", format: { type: "json_schema", schema: REVIEW_SCHEMA } },
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: image.mediaType, data: image.data } },
            {
              type: "text",
              text: `Wearing: ${worn.map((id) => getProduct(id)!.name).join(", ") || "nothing yet"}.${shape ? ` On-device scan: ${shape} face.` : ""} Review this look.`,
            },
          ],
        },
      ],
    });
    const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    return Response.json({ ...sanitizeReview(JSON.parse(text), worn), mode: "ai", sessionOk });
  } catch (err) {
    console.error("[review] Claude request failed, using demo review:", err);
    return Response.json({ ...mockReview(worn, shape), fallback: true, sessionOk });
  }
}
