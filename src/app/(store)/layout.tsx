import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { CartDrawer } from "@/components/cart-drawer";
import { LegalLinks } from "@/components/LegalLinks";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-20 pt-8 sm:px-6">{children}</main>
      <footer className="border-t border-white/5 px-6 py-8 text-sm text-white/45">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <p>
            © {2026} Neon Atelier: a demo store for <span className="text-white/70">Virtual Try-On Studio</span>. All products are fictional.
          </p>
          <div className="flex gap-4">
            <Link href="/shop" className="hover:text-white">Shop</Link>
            <Link href="/try-on" className="hover:text-white">Try-On</Link>
            <Link href="/brands" className="hover:text-white">For brands</Link>
          </div>
          <LegalLinks />
        </div>
      </footer>
      <CartDrawer />
    </>
  );
}
