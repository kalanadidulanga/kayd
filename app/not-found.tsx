import type { Metadata } from "next";
import Link from "next/link";


import { Flow } from "@/components/flow/flow";

export const metadata: Metadata = { title: "Not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
    <Flow />
    <main data-flow="swirl" data-tone="ink" className="relative grid min-h-[100dvh] content-center justify-items-center overflow-clip px-5 text-center">
      <h1 className="d d-xl relative" data-rock="10">Nothing flows through here</h1>
      <p data-rock="8" className="lead relative mt-5 max-w-[34ch]">There is no page at this address. It may be old or mistyped.</p>
      <nav aria-label="Back into the site" className="relative z-10 mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="key">
          Home
        </Link>
        <Link href="/work" className="key">
          Work
        </Link>
        <Link href="/contact" className="key">
          Contact
        </Link>
      </nav>
    </main>
    </>
  );
}
