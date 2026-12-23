"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { calm } from "@/lib/motion";

export type Roll = { key: string; label: string; items: { id: string; name: string; year: string }[] };

// Code 39 for "KAYD": nine bars and spaces per character, 1 is wide. It scans.
const CODE39 = ["010010100", "100000011", "100001001", "110010000", "000011001", "010010100"];

function Barcode() {
  let x = 0;
  const bars: React.ReactNode[] = [];
  CODE39.forEach((char, c) => {
    [...char].forEach((bit, i) => {
      const w = bit === "1" ? 3 : 1;
      if (i % 2 === 0) bars.push(<rect key={`${c}-${i}`} x={x} width={w} height="24" />);
      x += w;
    });
    x += 1;
  });
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${x - 1} 24`} preserveAspectRatio="none" shapeRendering="crispEdges" className="h-12 w-full fill-current">
      {bars}
    </svg>
  );
}

type Node = { x: number; y: number; px: number; py: number };

/**
 * Hangs the list like paper: a chain of points, one per row edge, solved
 * with Verlet integration, each real DOM row sheared to follow its link.
 * It sleeps when still, so an idle page costs nothing.
 */
function hang(list: HTMLElement, onTorn: () => void) {
  const rows = [...list.children] as HTMLElement[];
  const len = rows.map((r) => r.offsetHeight);
  const rest = [0];
  len.forEach((h) => rest.push(rest[rest.length - 1] + h));
  const total = rest[rest.length - 1];
  list.style.height = `${total}px`;
  list.dataset.live = "";

  const nodes: Node[] = rest.map((y) => ({ x: 0, y: y - total, px: 0, py: y - total }));
  let feed = -total;
  let torn = false;
  let raf = 0;
  let last = 0;
  let nextStep = 0;
  let still = 0;
  let visible = true;
  let grab: { i: number; dx: number; dy: number; x: number; y: number; moved: boolean } | null = null;
  let suppressClick = false;

  const held = (i: number) => !torn && (i === 0 || rest[i] + feed <= 0);

  function step() {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (held(i)) {
        n.x = n.px = 0;
        n.y = n.py = rest[i] + feed;
        continue;
      }
      const vx = (n.x - n.px) * 0.982;
      const vy = (n.y - n.py) * 0.982;
      n.px = n.x;
      n.py = n.y;
      n.x += vx;
      n.y += vy + 0.32;
    }
    if (grab?.moved) {
      const n = nodes[grab.i];
      n.x += (grab.x - n.x) * 0.5;
      n.y += (grab.y - n.y) * 0.5;
    }
    for (let pass = 0; pass < 14; pass++) {
      for (let i = 0; i < len.length; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const wa = held(i) ? 0 : 1;
        const wb = held(i + 1) ? 0 : 1;
        if (!(wa + wb)) continue;
        const k = (d - len[i]) / d / (wa + wb);
        a.x += dx * k * wa;
        a.y += dy * k * wa;
        b.x -= dx * k * wb;
        b.y -= dy * k * wb;
      }
      // Paper resists folding: pull each point towards the line of its neighbours.
      for (let i = 1; i < nodes.length - 1; i++) {
        if (held(i)) continue;
        nodes[i].x += ((nodes[i - 1].x + nodes[i + 1].x) / 2 - nodes[i].x) * 0.3;
      }
    }
  }

  function draw() {
    for (let i = 0; i < rows.length; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const lean = (b.x - a.x) / len[i];
      // Shear, not rotation: every row meets the next edge to edge, so the sheet bends without gaps.
      rows[i].style.transform = `matrix(1,0,${lean.toFixed(4)},${((b.y - a.y) / len[i]).toFixed(4)},${a.x.toFixed(2)},${a.y.toFixed(2)})`;
      rows[i].style.backgroundColor = `color-mix(in srgb, var(--ink) ${Math.min(16, Math.abs(lean) * 34).toFixed(1)}%, var(--paper))`;
    }
  }

  function frame(now: number) {
    raf = 0;
    const steps = Math.min(4, Math.max(1, Math.round((now - (last || now - 8)) / 8)));
    last = now;
    if (feed < 0 && now >= nextStep) {
      feed = Math.min(0, feed + 21);
      nextStep = now + 38;
    }
    for (let i = 0; i < steps; i++) step();
    draw();
    if (torn && nodes[0].y > window.innerHeight * 1.2) return onTorn();
    const energy = nodes.reduce((m, n) => Math.max(m, Math.abs(n.x - n.px), Math.abs(n.y - n.py)), 0);
    still = energy < 0.02 && feed === 0 && !grab ? still + 1 : 0;
    if (visible && still < 20) raf = requestAnimationFrame(frame);
  }
  function wake() {
    still = 0;
    if (!raf && visible) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  function local(e: PointerEvent) {
    const box = list.getBoundingClientRect();
    return { x: e.clientX - box.left - box.width / 2, y: e.clientY - box.top };
  }
  const nearest = (y: number) => nodes.reduce((best, n, i) => (Math.abs(n.y - y) < Math.abs(nodes[best].y - y) ? i : best), 0);

  function down(e: PointerEvent) {
    if (e.button || torn) return;
    const p = local(e);
    const i = Math.max(1, nearest(p.y));
    grab = { i, dx: nodes[i].x - p.x, dy: nodes[i].y - p.y, x: nodes[i].x, y: nodes[i].y, moved: false };
    suppressClick = false;
  }
  function move(e: PointerEvent) {
    const p = local(e);
    if (grab) {
      const x = p.x + grab.dx;
      const y = p.y + grab.dy;
      if (!grab.moved && Math.hypot(x - grab.x, y - grab.y) < 7) return;
      grab.moved = suppressClick = true;
      grab.x = x;
      grab.y = y;
      if (feed === 0 && Math.hypot(x, y) > rest[grab.i] + 110) {
        torn = true;
        grab = null;
      }
      wake();
      return;
    }
    // Brushing past it moves it.
    if (e.pointerType !== "mouse" || torn || p.y < 0 || p.y > total + 30 || Math.abs(p.x - nodes[nearest(p.y)].x) > list.offsetWidth / 2 + 12) return;
    const push = Math.max(-14, Math.min(14, e.movementX)) * 0.09;
    const at = nearest(p.y);
    nodes.forEach((n, i) => {
      if (!held(i)) n.x += push * Math.exp(-((i - at) ** 2) / 10);
    });
    if (push) wake();
  }
  const up = () => {
    if (grab) wake();
    grab = null;
  };
  const click = (e: MouseEvent) => {
    if (suppressClick) {
      e.preventDefault();
      e.stopPropagation();
    }
    suppressClick = false;
  };
  let lastScroll = window.scrollY;
  function scroll() {
    const v = Math.max(-40, Math.min(40, window.scrollY - lastScroll));
    lastScroll = window.scrollY;
    if (!visible || torn) return;
    nodes.forEach((n, i) => {
      if (!held(i)) n.x += v * 0.012 * (rest[i] / total);
    });
    wake();
  }

  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  });
  seen.observe(list);
  list.addEventListener("pointerdown", down);
  list.addEventListener("click", click, true);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("scroll", scroll, { passive: true });
  draw();
  wake();

  return () => {
    cancelAnimationFrame(raf);
    seen.disconnect();
    list.removeEventListener("pointerdown", down);
    list.removeEventListener("click", click, true);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    window.removeEventListener("scroll", scroll);
  };
}

/** The hero: choose a roll and the header prints it. Pull hard and it tears. */
export function Receipt({ rolls, totals, name, job, children }: { rolls: Roll[]; totals: [string, number][]; name: string; job: string; children: React.ReactNode }) {
  const [print, setPrint] = useState({ roll: 0, n: 0 });
  const list = useRef<HTMLUListElement>(null);
  const roll = rolls[print.roll];
  const next = useCallback(() => setPrint((p) => ({ roll: (p.roll + 1) % rolls.length, n: p.n + 1 })), [rolls.length]);

  useEffect(() => {
    if (!list.current || calm()) return;
    let stop: (() => void) | undefined;
    let gone = false;
    // Row heights depend on the font.
    document.fonts.ready.then(() => {
      if (!gone && list.current) stop = hang(list.current, next);
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [print, next]);

  return (
    <div className="wrap grid h-full gap-x-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="flex flex-col justify-center pb-10 pt-12 lg:min-h-[calc(100svh-var(--head))] lg:py-12">
        {children}
        <fieldset className="mt-10">
          <legend className="mb-3 font-semibold">Print my work for</legend>
          <div className="flex flex-wrap gap-x-3 gap-y-4">
            {rolls.map((r, i) => (
              <button key={r.key} type="button" className="key" aria-pressed={i === print.roll} onClick={() => setPrint((p) => ({ roll: i, n: p.n + 1 }))}>
                {r.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="relative flex min-h-[43rem] justify-center lg:justify-end">
        <ul key={print.n} ref={list} aria-label={`Projects: ${roll.label}`} className="receipt print">
          <li className="d !pt-8 text-center text-[2.1rem]" style={{ "--w": 150 } as React.CSSProperties}>
            KayD
          </li>
          <li className="text-center">{name}</li>
          <li className="!pb-3 text-center">{job}</li>
          <li>
            <div className="rule pt-2 font-bold">{roll.label}</div>
          </li>
          {roll.items.map((p) => (
            <li key={p.id}>
              <Link href={`/work/${p.id}`} draggable={false}>
                <span className="truncate">{p.name}</span>
                <span>{p.year}</span>
              </Link>
            </li>
          ))}
          <li className="!pt-3">
            <div className="rule flex justify-between pt-2 text-[1.05rem] font-bold">
              <span>Projects</span>
              <span>{roll.items.length}</span>
            </div>
          </li>
          {totals.map(([k, v]) => (
            <li key={k} className="flex justify-between">
              <span>{k}</span>
              <span>{v}</span>
            </li>
          ))}
          <li className="!pt-4">
            <Barcode />
          </li>
          <li className="!pb-5 text-center">Pull to tear</li>
        </ul>
      </div>
    </div>
  );
}
