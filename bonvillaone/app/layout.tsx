import type { Metadata } from "next";
import "./globals.css";
import { Cormorant_Garamond, DM_Mono, DM_Sans, Pinyon_Script } from "next/font/google";
import LayoutContent from "@/screens/HomeScreen/LayoutContent";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});
const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-mono-dm",
  display: "swap",
});

const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script-pinyon",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bonvilla — Elevated Activewear",
  description:
    "Premium gymwear designed to sculpt, support, and elevate your everyday strength.",
};

// Runs before first paint: plays the wordmark curtain once per browser session
// (never in the CMS, never with reduced motion).
const introScript = `(function(){try{var d=document.documentElement;if(location.pathname.indexOf('/cms')===0)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(sessionStorage.getItem('bon-intro'))return;sessionStorage.setItem('bon-intro','1');d.setAttribute('data-intro','play');}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} ${dmMono.variable} ${pinyon.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="font-body antialiased relative">
        <div className="noise-overlay" aria-hidden />
        <LayoutContent>{children}</LayoutContent>
      </body>
    </html>
  );
}
