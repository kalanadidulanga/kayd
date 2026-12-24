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
  // No og:url here: pages inherit this, and each sets its own canonical.
  openGraph: { type: "website", locale: "en_US", title, description: siteConfig.description, siteName: siteConfig.name },
  twitter: { card: "summary_large_image", title, description: siteConfig.description },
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
