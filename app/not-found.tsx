import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="on-ink grid min-h-[100dvh] place-items-center px-5 py-16">
      <div className="ticket feed w-full max-w-[25rem] rotate-2">
        <div className="ticket-body text-center">
          <h1 className="d d-md">This page is not in the book</h1>
          <p className="mt-4">The address may be old or mistyped. Nothing was charged.</p>
          <p className="rule print mt-6 flex justify-between pt-4 text-[1.05rem] font-bold">
            <span>Pages found</span>
            <span>0</span>
          </p>
          <nav aria-label="Back into the site" className="rule mt-4 flex justify-center gap-6 pt-5 font-semibold">
            <Link href="/" className="link">
              Home
            </Link>
            <Link href="/work" className="link">
              Work
            </Link>
            <Link href="/contact" className="link">
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </main>
  );
}
