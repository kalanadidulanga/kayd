import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";

import { Analytics } from "@/components/analytics";
import { profile } from "@/config/profile";
import { siteConfig } from "@/config/site";

const display = Unbounded({ subsets: ["latin"], variable: "--font-unbounded" });
const text = Onest({ subsets: ["latin"], variable: "--font-onest" });

const title = `${profile.name} | ${siteConfig.name}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: title, template: `%s | ${profile.displayName}` },
  description: siteConfig.description,
  keywords: [profile.name, ...profile.alternateNames, "Full Stack Software Engineer", "Next.js Developer", "React Native Developer"],
  authors: [{ name: profile.name, url: siteConfig.url }],
  creator: "kalanadidulanga",
  // What to share is set by each page: see lib/seo.ts.
};

export const viewport: Viewport = { themeColor: "#23102f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        {/* Arms the motion. Without JavaScript everything shows in its final state. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js")` }} />
      </head>
      <body className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
