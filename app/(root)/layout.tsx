import { Flow } from "@/components/flow/flow";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ScrollWave } from "@/components/scroll-wave";
import { SmoothScroll } from "@/components/smooth-scroll";

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="key on-ink sr-only fixed left-4 top-20 z-[60] focus:not-sr-only focus:fixed focus:px-5 focus:py-3">
        Skip to content
      </a>
      <Flow />
      <SmoothScroll />
      <SiteHeader />
      <ScrollWave />
      <main id="main" tabIndex={-1} className="page outline-none">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
