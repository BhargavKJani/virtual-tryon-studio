import { connection } from "next/server";
import { STYLIST_MODEL } from "@/lib/stylist";
import { billingEnabled, demoOnly } from "@/lib/billing/config";

/** Claude runs only when payments are configured, so every AI call belongs to a signed-in user's plan. */
export async function GET() {
  await connection();
  const billing = billingEnabled();
  const ai = Boolean(process.env.ANTHROPIC_API_KEY?.trim()) && billing;
  return Response.json({ mode: ai ? "ai" : "demo", model: STYLIST_MODEL, ai, billing, demoOnly: demoOnly() });
}
