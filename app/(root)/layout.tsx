import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="key key-hi on-ink sr-only fixed left-4 top-20 z-[60] focus:not-sr-only focus:fixed focus:px-5 focus:py-3">
        Skip to content
      </a>
      <SmoothScroll />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
