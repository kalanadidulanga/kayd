"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { routesConfig } from "@/config/routes";

export function SiteHeader() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => menu.current?.close(), [path]);
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <header className="site-head on-pink">
      <div className="wrap flex h-full items-center justify-between">
        <Link href="/" aria-label="KayD, home" className="d text-[1.6rem]" style={{ "--w": 140 } as React.CSSProperties}>
          KayD
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {routesConfig.mainNav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(item.href)} className="nav-link">
              {item.title}
            </Link>
          ))}
        </nav>
        <button type="button" className="min-h-11 px-2 font-semibold md:hidden" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </div>
      <span aria-hidden="true" className="slot" />
      <dialog ref={menu} aria-label="Menu" className="menu on-pink">
        <div className="flex h-full flex-col justify-between px-[var(--pad)] pb-8 pt-1.5">
          <button type="button" className="min-h-11 self-end px-2 font-semibold" onClick={() => menu.current?.close()}>
            Close
          </button>
          <nav aria-label="Menu" className="flex flex-col gap-3">
            {[{ title: "Home", href: "/" }, ...routesConfig.mainNav].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === "/" ? (path === "/" ? "page" : undefined) : current(item.href)}
                onClick={() => menu.current?.close()}
                className="d text-[13vw] aria-[current=page]:underline aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-4"
                style={{ "--w": 90 } as React.CSSProperties}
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
