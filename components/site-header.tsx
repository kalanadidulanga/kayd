"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { routesConfig } from "@/config/routes";
import { onScroll, stops } from "@/lib/motion";

/**
 * At the top of a page, a full-width bar. Scroll down and it folds into a
 * small pill that names the part you are in; scroll up, point at it or tab
 * into it and it opens again.
 */
export function SiteHeader() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [top, setTop] = useState(true);
  const [fold, setFold] = useState(false);
  const [part, setPart] = useState("");

  useEffect(() => {
    menu.current?.close();
    let last = scrollY;
    return onScroll(() => {
      const y = scrollY;
      setTop(y < 40);
      if (y < 40 || y < last - 4) setFold(false);
      else if (y > last + 4) setFold(true);
      last = y;
      setPart(stops().filter((s) => s.top <= y + innerHeight * 0.4).at(-1)?.name ?? "");
    });
  }, [path]);

  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);
  const links = routesConfig.mainNav.filter((i) => i.href !== "/contact");

  return (
    <header className="head" data-top={top || undefined} data-fold={(fold && !!part) || undefined}>
      <div className="head-bar" onPointerEnter={(e) => e.pointerType === "mouse" && setFold(false)} onFocus={() => setFold(false)}>
        <Link href="/" aria-label="KayD, home" data-rock="4" className="head-logo d">
          {/* The K of KayD: two lines rise together, then the coral one leaves. */}
          <svg viewBox="0 0 26 28" aria-hidden="true" className="head-mark">
            <path d="M2 2v24" />
            <path d="M12.5 14.5c5.5 0 9 4 11.5 11.5" />
            <path className="hot" pathLength={1} d="M8.5 26v-4C8.5 12 18 13 24 2" />
          </svg>
          ayD
        </Link>
        <div className="head-mid">
          <span aria-hidden="true" className="head-part">
            {part}
          </span>
          <nav aria-label="Main" data-rock="4" className="head-nav">
            {links.map((item) => (
              <Link key={item.href} href={item.href} aria-current={current(item.href)} className="nav-link">
                {item.title}
              </Link>
            ))}
          </nav>
        </div>
        <Link href="/contact" aria-current={current("/contact")} className="head-cta">
          Contact
        </Link>
        <button type="button" className="head-menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </div>
      <dialog ref={menu} aria-label="Menu" className="menu on-coral">
        <div className="relative flex h-full flex-col px-[var(--pad)] pb-8 pt-3">
          <button type="button" className="min-h-11 self-end px-2 text-lg font-bold" onClick={() => menu.current?.close()}>
            Close
          </button>
          <nav aria-label="Menu" className="relative z-10 mt-2 flex flex-col">
            {[{ title: "Home", href: "/" }, ...routesConfig.mainNav].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === "/" ? (path === "/" ? "page" : undefined) : current(item.href)}
                onClick={() => menu.current?.close()}
                className="d py-1 text-[min(11vw,8svh)] aria-[current=page]:underline aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-8"
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
