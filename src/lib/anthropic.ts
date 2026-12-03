import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export function claude() {
  const ws = process.env.ANTHROPIC_WORKSPACE_ID?.trim();
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, ...(ws ? { defaultHeaders: { "anthropic-workspace-id": ws } } : {}) });
}
