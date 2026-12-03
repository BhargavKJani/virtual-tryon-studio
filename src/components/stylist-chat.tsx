"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, Send, ScanFace, Plus } from "lucide-react";
import { formatPrice, getProduct } from "@/lib/products";
import type { ChatMessage, StylistReply } from "@/lib/stylist";
import { useCart } from "./cart-provider";
import { useAccount } from "./AccountProvider";
import { postWithSession } from "@/lib/ai-session";
import type { FaceShape } from "@/lib/products";

interface UiMessage extends ChatMessage {
  productIds?: string[];
}

const SUGGESTIONS = [
  "I have a round face, what glasses suit me?",
  "Bold party look under ₹1,500",
  "Minimal earrings for work",
  "Futuristic festival outfit",
];

export function StylistChat({ onTry, className = "", faceShape }: { onTry?: (productId: string) => void; className?: string; faceShape?: FaceShape | null }) {
  const { add } = useCart();
  const acc = useAccount();
  const [notice, setNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([
    {
      role: "assistant",
      content:
        "Hi, I'm Lumi ✦ your AI stylist. Tell me your face shape, the occasion or the vibe you're going for, and I'll pick frames, hats and earrings to try on.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"ai" | "demo" | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: UiMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const { data, notice: n } = await postWithSession<StylistReply & { sessionOk?: boolean }>(acc, "/api/chat", {
        // The greeting is UI-only; the API expects the conversation to start with the user.
        messages: next.slice(1).map(({ role, content }) => ({ role, content })),
        ...(faceShape ? { faceShape } : {}),
      });
      setNotice(n ?? (data.mode === "demo" && acc.billing && acc.ai && !acc.account ? "Sign in with Google for 3 free AI styling sessions by Claude." : null));
      setMode(data.mode);
      setMessages((m) => [...m, { role: "assistant", content: data.reply, productIds: data.productIds }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Sorry, I lost my connection to the style studio. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`glass flex flex-col rounded-3xl ${className}`} data-testid="stylist-chat" aria-label="AI stylist chat">
      <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-cyan-400 text-[#05040d]">
          <Bot size={18} />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold">Lumi · AI stylist</p>
          <p className="text-[11px] text-white/50">Recommends from the live catalogue</p>
        </div>
        {mode && (
          <span
            data-testid="stylist-mode"
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ring-1 ${mode === "ai" ? "bg-emerald-400/15 text-emerald-200 ring-emerald-400/40" : "bg-amber-400/15 text-amber-200 ring-amber-400/40"}`}
          >
            {mode === "ai" ? "Claude" : "Demo mode"}
          </span>
        )}
      </header>

      <div ref={scrollRef} className="flex max-h-[420px] min-h-[260px] flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col gap-2 ${m.role === "user" ? "items-end" : "items-start"}`}>
            <p
              className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-gradient-to-r from-cyan-500/80 to-violet-500/80 text-white" : "bg-white/[0.07] text-white/90"}`}
              data-testid={m.role === "assistant" ? "assistant-message" : "user-message"}
            >
              {m.content}
            </p>
            {m.productIds && m.productIds.length > 0 && (
              <div className="flex w-full flex-wrap gap-2">
                {m.productIds.map((id) => {
                  const p = getProduct(id);
                  if (!p) return null;
                  return (
                    <div key={id} className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 p-2 pr-2.5" data-testid="recommendation">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" className="h-8 w-12 object-contain" />
                      <div className="text-xs">
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-cyan-300">{formatPrice(p.price)}</p>
                      </div>
                      {onTry ? (
                        <button className="btn btn-primary !px-2.5 !py-1 text-[11px]" onClick={() => onTry(id)} data-testid={`try-${id}`}>
                          <ScanFace size={13} /> Try it
                        </button>
                      ) : (
                        <a href={`/try-on?product=${id}`} className="btn btn-primary !px-2.5 !py-1 text-[11px]">
                          <ScanFace size={13} /> Try it
                        </a>
                      )}
                      <button className="btn btn-ghost !p-1" onClick={() => add(id)} aria-label={`Add ${p.name} to bag`}>
                        <Plus size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-white/50">
            <Loader2 size={14} className="animate-spin" /> Lumi is styling…
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 px-4 pb-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/70 hover:border-cyan-400/50 hover:text-white" onClick={() => send(s)}>
            {s}
          </button>
        ))}
      </div>
      {notice && <p className="px-4 pb-1 text-xs text-amber-200" data-testid="stylist-notice">{notice}</p>}
      <form
        className="flex gap-2 border-t border-white/10 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for style advice…"
          className="flex-1 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm outline-none placeholder:text-white/35 focus:border-cyan-400/60"
          data-testid="chat-input"
          aria-label="Message the AI stylist"
        />
        <button type="submit" className="btn btn-primary !px-3" disabled={loading || !input.trim()} aria-label="Send" data-testid="chat-send">
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
