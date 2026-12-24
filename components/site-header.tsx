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
        <Link href="/" aria-label="KayD, home" data-rock="4" className="head-logo">
          {/* One line writes the name; the y runs off as the current. */}
          <svg viewBox="0 0 78 39" aria-hidden="true">
            <path d="M3 3v23M14.5 12C13.5 17 9 19.5 3 19.5M8.5 19c4 .3 6.300 3 7 7" />
            <circle cx="28" cy="19" r="7" />
            <path d="M35 12v14M42 12v7a6.5 6.5 0 0 0 13 0" />
            <circle cx="68" cy="19" r="7" />
            <path d="M75 3v23" />
            <path className="hot" pathLength={1} d="M55 12v13c0 7-4 10-9.5 10-8 0-11.5-3-20-3S12 36 3 36" />
          </svg>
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
