"use client";

import Link from "next/link";
import { AccountButton } from "./AccountButton";
import { usePathname } from "next/navigation";
import { ShoppingBag, Sparkles } from "lucide-react";
import { useCart } from "./cart-provider";

const LINKS: { href: string; label: string; long?: string }[] = [
  { href: "/shop", label: "Shop" },
  { href: "/try-on", label: "Try-On", long: " Mirror" },
  { href: "/pricing", label: "Plans" },
  { href: "/brands", label: "For brands" },
];

export function SiteHeader() {
  const { totals, setOpen } = useCart();
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <nav className="glass mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2 font-[family-name:var(--font-display)] text-sm font-bold tracking-wider">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 text-[#05040d] shadow-[0_0_20px_rgb(34_211_238/0.5)]">
            <Sparkles size={16} />
          </span>
          <span className="hidden sm:inline">
            NEON<span className="text-cyan-300">ATELIER</span>
          </span>
        </Link>
        <div className="flex items-center gap-1 text-sm">
          {LINKS.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs transition-colors sm:px-3 sm:text-sm ${
                  active ? "bg-white/10 text-white" : "text-white/65 hover:text-white"
                }`}
              >
                {l.label}
                {l.long && <span className="hidden sm:inline">{l.long}</span>}
              </Link>
            );
          })}
        </div>
        <AccountButton />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn btn-ghost relative !px-3"
          aria-label={`Open bag (${totals.count} items)`}
          data-testid="cart-button"
        >
          <ShoppingBag size={18} />
          <span
            data-testid="cart-count"
            className="grid h-5 min-w-5 place-items-center rounded-full bg-cyan-400 px-1 text-[11px] font-bold text-[#05040d]"
          >
            {totals.count}
          </span>
        </button>
      </nav>
    </header>
  );
}
