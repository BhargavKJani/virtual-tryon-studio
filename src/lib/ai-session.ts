"use client";

import type { AccountState } from "@/components/AccountProvider";
import { startAiUse } from "./billing/client";

/**
 * One AI styling session is shared by the stylist chat and the look review on a page,
 * so a chat plus a review of the result counts as one use (up to 8 Claude calls).
 */
let current: string | null = null;

export async function ensureSession(acc: AccountState): Promise<{ sessionId: string | null; notice: string | null }> {
  if (current) return { sessionId: current, notice: null };
  const s = await startAiUse(acc);
  current = s.sessionId;
  return s;
}

export function dropSession() {
  current = null;
}

/** POST to an AI route with the shared session; if that session is used up, open one more and retry once. */
export async function postWithSession<T extends { sessionOk?: boolean }>(
  acc: AccountState,
  url: string,
  body: Record<string, unknown>,
): Promise<{ data: T; notice: string | null }> {
  const call = async (sid: string | null) => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (sid) headers.Authorization = `Bearer ${await acc.token()}`;
    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(sid ? { ...body, session: sid } : body) });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
    return data;
  };
  let { sessionId, notice } = await ensureSession(acc);
  let data = await call(sessionId);
  if (sessionId && data.sessionOk === false) {
    dropSession();
    ({ sessionId, notice } = await ensureSession(acc));
    if (sessionId) data = await call(sessionId);
  }
  return { data, notice };
}
