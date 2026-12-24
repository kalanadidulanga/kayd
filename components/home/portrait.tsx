"use client";

import Image from "next/image";
import { useRef } from "react";

/** Drawn by the current itself (see Flow). Point at it and the photo shows through. */
export function Portrait({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  function look(e: React.PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    ref.current!.style.setProperty("--x", `${e.clientX - box.left}px`);
    ref.current!.style.setProperty("--y", `${e.clientY - box.top}px`);
  }
  return (
    <div ref={ref} className="portrait" onPointerMove={look} onPointerDown={look}>
      <Image src="/photos/me.webp" alt={alt} width={615} height={900} unoptimized loading="eager" data-face="" />
    </div>
  );
}
