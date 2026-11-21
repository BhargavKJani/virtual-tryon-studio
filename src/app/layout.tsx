import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Orbitron } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Orbitron({ variable: "--font-display", subsets: ["latin"], weight: ["500", "700", "800"] });

export const metadata: Metadata = {
  title: {
    default: "Virtual Try-On Studio · Neon Atelier",
    template: "%s · Virtual Try-On Studio",
  },
  description:
    "Try glasses, hats and earrings on live with your webcam. AI stylist, snapshot your look, and an embeddable try-on widget for brands.",
};

export const viewport: Viewport = { themeColor: "#05040d" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="bg-aurora" aria-hidden />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
