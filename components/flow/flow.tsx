"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { calm, clamp } from "@/lib/motion";

/**
 * The current behind the page: thousands of short trails moving through one
 * field. Each section says what the field does with `data-flow` and which
 * colours it takes with `data-tone`; anything marked `data-rock` parts the
 * water. Sections with their own background simply cover it.
 */
const FLOWS = {
  swirl: { turb: 1, x: 0, y: 0, hand: 1, face: 0, whirl: 0 },
  drift: { turb: 0.55, x: 1.1, y: 0, hand: 0.7, face: 0, whirl: 0 },
  river: { turb: 0.42, x: -2.6, y: 0, hand: 0.6, face: 0, whirl: 0 },
  fall: { turb: 0.4, x: 0, y: 2.4, hand: 0.6, face: 0, whirl: 0 },
  face: { turb: 0.3, x: 0.95, y: 0, hand: 0.25, face: 1, whirl: 0 },
  whirl: { turb: 0.35, x: 0, y: 0, hand: 0.3, face: 0, whirl: 1 },
  calm: { turb: 0.16, x: 0.3, y: 0, hand: 0.15, face: 0, whirl: 0 },
};
type Mode = (typeof FLOWS)["swirl"];
const KEYS = Object.keys(FLOWS.swirl) as (keyof Mode)[];

/* First and second line colour, page and text, as in globals.css. */
const INK = [35, 16, 47];
const CREAM = [255, 240, 220];
const CORAL = [255, 111, 97];
const TONES: Record<string, number[][]> = { ink: [CORAL, CREAM, INK, CREAM], cream: [CORAL, INK, CREAM, INK], coral: [INK, CREAM, CORAL, INK] };

const POINTS = 15; // per trail
const STRIDE = 7; // x0 y0 x1 y1 alpha kind width
const ROWS = 210; // lines in the portrait
const COLS = 150;
const REACH = 74; // how far a rock is felt

const VERT = `attribute vec2 q;attribute vec4 s;attribute vec3 a;uniform vec2 R;varying float al,kd,ed,wd;
void main(){vec2 d=s.zw-s.xy;float l=max(length(d),.001);vec2 n=vec2(-d.y,d.x)/l;float w=a.z;wd=w;vec2 p=mix(s.xy,s.zw,q.x)+n*q.y*(w+.7)+d/l*(q.x-.5)*.6;al=a.x;kd=a.y;ed=q.y*(w+.7);gl_Position=vec4(p/R*vec2(2,-2)+vec2(-1,1),0,1);}`;
const FRAG = `precision highp float;uniform vec3 A,B;varying float al,kd,ed,wd;
void main(){float c=al*clamp(wd+.5-abs(ed),0.,1.)*min(1.,.35+wd*1.3);gl_FragColor=vec4(mix(A,B,kd)*c,c);}`;

export function Flow() {
  const path = usePathname();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    const inst = gl?.getExtension("ANGLE_instanced_arrays");
    if (!gl || !inst) return;
    const still = calm();
    const root = document.documentElement;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    const uniform = (n: string) => gl.getUniformLocation(program, n);
    const [uR, uA, uB] = ["R", "A", "B"].map(uniform);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let w = innerWidth;
    let h = innerHeight;
    const small = w < 800;
    const N = Math.round(clamp((w * h) / 460, 1100, small ? 1300 : 4600));
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const life = new Float32Array(N);
    const full = new Float32Array(N);
    const near = new Float32Array(N);
    const speed = Float32Array.from({ length: N }, () => 0.75 + Math.random() * 0.55);
    const kind = Uint8Array.from({ length: N }, () => (Math.random() > 0.6 ? 1 : 0));
    // Every trail remembers where it has been: x, y, alpha, kind.
    const past = new Float32Array(N * POINTS * 4);
    let head = 0;
    const out = new Float32Array((N * POINTS + (document.querySelector("[data-face]") ? ROWS * COLS : 0)) * STRIDE);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const q = gl.getAttribLocation(program, "q");
    gl.enableVertexAttribArray(q);
    gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, out.byteLength, gl.DYNAMIC_DRAW);
    for (const [name, size, at] of [["s", 4, 0], ["a", 3, 16]] as const) {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * 4, at);
      inst.vertexAttribDivisorANGLE(loc, 1);
    }

    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = still ? innerHeight : canvas.clientHeight || innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.uniform2f(uR, w, h);
    }
    size();

    // What the page asks for.
    const sections = [...document.querySelectorAll<HTMLElement>("[data-flow]")];
    const find = () => [...document.querySelectorAll<HTMLElement>("[data-rock], .top-flow :is(h1, p, ul, dl, form, .key, .link, .photo)")];
    let rocks = find();
    // Filtering a list or sending a form swaps what is on the page.
    let moved = false;
    const watch = new MutationObserver(() => (moved = true));
    watch.observe(document.body, { childList: true, subtree: true });
    let eye: HTMLElement | null = null;
    const portrait = document.querySelector<HTMLImageElement>("[data-face]");
    const mode: Mode = { ...FLOWS.swirl };
    const colour = TONES.ink.map((c) => [...c]);

    // The portrait, as a grid of how bright each spot is and who it belongs to.
    const FW = 220;
    let FH = 0;
    let light: Float32Array | null = null;
    let inside: Uint8Array | null = null;
    async function readFace() {
      if (!portrait) return;
      await portrait.decode().catch(() => {});
      if (!portrait.naturalWidth) return;
      const pad = document.createElement("canvas");
      FH = Math.round((FW * portrait.clientHeight) / Math.max(1, portrait.clientWidth));
      if (!FH) return;
      pad.width = FW;
      pad.height = FH;
      const g = pad.getContext("2d", { willReadFrequently: true })!;
      const s = Math.max(FW / portrait.naturalWidth, FH / portrait.naturalHeight);
      g.drawImage(portrait, (FW - portrait.naturalWidth * s) / 2, 0, portrait.naturalWidth * s, portrait.naturalHeight * s);
      const d = g.getImageData(0, 0, FW, FH).data;
      const l = new Float32Array(FW * FH);
      const mine = new Uint8Array(FW * FH);
      for (let i = 0; i < l.length; i++) {
        const v = (d[i * 4] * 0.45 + d[i * 4 + 1] * 0.42 + d[i * 4 + 2] * 0.13) / 255;
        mine[i] = d[i * 4 + 3] > 120 ? 1 : 0;
        l[i] = mine[i] ? 0.09 + clamp((v - 0.1) * 1.5) ** 1.15 : 0;
      }
      light = l;
      inside = mine;
    }
    void readFace();

    const hand = { x: w * 0.62, y: h * 0.45, tx: w * 0.62, ty: h * 0.45, last: -1e9 };
    const rings: { x: number; y: number; t: number }[] = [];
    const move = (e: PointerEvent) => {
      hand.tx = e.clientX;
      hand.ty = e.clientY;
      hand.last = performance.now();
    };
    const ring = (x: number, y: number) => {
      rings.push({ x, y, t: performance.now() });
      if (rings.length > 4) rings.shift();
    };
    const press = (e: PointerEvent) => ring(e.clientX, e.clientY);
    const splash = () => ring(w / 2, h / 2);

    let face: DOMRect | null = null;
    /** Whether a spot is on Kalana, so the trails can pass behind. */
    function covered(x: number, y: number) {
      if (!face || !inside) return false;
      const u = ((x - face.left) / face.width) * FW;
      const v = ((y - face.top) / face.height) * FH;
      return u >= 0 && v >= 0 && u < FW && v < FH && inside[(v | 0) * FW + (u | 0)] === 1;
    }

    /** Kalana himself: level lines, thicker where the photo is brighter. */
    function drawFace(n: number, t: number) {
      if (!face || !light) return n;
      const { left, top, width, height } = face;
      const gap = height / ROWS;
      const show = mode.face * 1.5;
      for (let r = 0; r < ROWS; r++) {
        const v = Math.min(FH - 1, ((r + 0.5) / ROWS) * FH) | 0;
        let x0 = 0;
        let y0 = 0;
        for (let c = 0; c <= COLS; c++) {
          const x = left + (c / COLS) * width;
          let y = top + (r + 0.5) * gap + Math.sin(x * 0.012 + t * 0.9 + r * 0.05) * 1.1;
          const dx = x - hand.x;
          const dy = y - hand.y;
          const d = dx * dx + dy * dy;
          if (d < 60000) y += Math.exp(-d / 9000) * Math.sin(dx * 0.05 + t * 4) * 9;
          if (c) {
            const l = light[v * FW + Math.min(FW - 1, ((c - 0.5) / COLS) * FW | 0)];
            const a = clamp(show - (c / COLS) * 0.5);
            if (l > 0.02 && a > 0.02) {
              out[n] = x0;
              out[n + 1] = y0;
              out[n + 2] = x;
              out[n + 3] = y;
              out[n + 4] = a;
              out[n + 5] = 1;
              out[n + 6] = l * gap * 0.5;
              n += STRIDE;
            }
          }
          x0 = x;
          y0 = y;
        }
      }
      return n;
    }

    function place(i: number, scatter: boolean) {
      const inFace = mode.face > 0.4 && face && Math.random() < 0.5;
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 12; tries++) {
        x = inFace ? face!.left + Math.random() * face!.width : Math.random() * (w + 80) - 40;
        y = inFace ? face!.top + Math.random() * face!.height : Math.random() * (h + 80) - 40;
        if (inFace) {
          if (!covered(x, y)) break;
        } else if (!boxes.some((b) => x > b.l && x < b.r && y > b.t && y < b.b)) break;
      }
      px[i] = x;
      py[i] = y;
      full[i] = life[i] = (scatter ? Math.random() : 1) * 60 + (inFace ? 40 : 90) + Math.random() * 130;
      near[i] = 0;
      for (let k = 0; k < POINTS; k++) past.set([x, y, 0, kind[i]], (i * POINTS + k) * 4);
    }

    let boxes: { l: number; t: number; r: number; b: number; cx: number; cy: number; hw: number; hh: number; round: number }[] = [];
    const worn: string[] = [];
    let live = true;
    let lastY = scrollY;
    let rush = 0;

    function read(blend: number) {
      const mid = h * 0.55;
      let best: HTMLElement | null = null;
      let gap = 1e9;
      live = false;
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.bottom < -40 || r.top > h + 40) continue;
        live = true;
        const d = r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0;
        if (d < gap) {
          gap = d;
          best = s;
        }
      }
      const tone = best?.dataset.tone ?? "ink";
      if (root.dataset.tone !== tone) root.dataset.tone = tone;
      const to = FLOWS[(best?.dataset.flow ?? "drift") as keyof typeof FLOWS];
      for (const k of KEYS) mode[k] += (to[k] - mode[k]) * blend;
      TONES[tone].forEach((c, i) => c.forEach((v, j) => (colour[i][j] += (v - colour[i][j]) * Math.min(1, blend * 2.4))));
      for (const [i, name] of [[2, "--bg"], [3, "--fg"]] as const) {
        const value = `rgb(${colour[i].map(Math.round).join(" ")})`;
        if (value !== worn[i]) root.style.setProperty(name, (worn[i] = value));
      }
      if (best) eye = best.querySelector<HTMLElement>("[data-whirl]") ?? eye;
      if (moved) {
        moved = false;
        rocks = find();
      }
      face = portrait && mode.face > 0.02 ? portrait.getBoundingClientRect() : null;
      if (face && (face.bottom < 0 || face.top > h)) face = null;
      boxes = [];
      for (const el of rocks) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -REACH || r.top > h + REACH || r.right < -REACH || r.left > w + REACH || !r.width) continue;
        const p = Number(el.dataset.rock ?? 8);
        boxes.push({ l: r.left - p, r: r.right + p, t: r.top - p, b: r.bottom + p, cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, hw: r.width / 2 + p, hh: r.height / 2 + p, round: el === eye ? r.width / 2 + p : 14 });
      }
    }

    function step(t: number, f: number, keep: boolean) {
      const slide = (scrollY - lastY) * 0.55;
      lastY = scrollY;
      rush += (slide - rush) * 0.12;
      const whirl = eye && mode.whirl > 0.02 ? eye.getBoundingClientRect() : null;
      const wx = whirl ? whirl.left + whirl.width / 2 : 0;
      const wy = whirl ? whirl.top + whirl.height / 2 : 0;
      const wr = whirl ? whirl.width / 2 : 0;
      const now = performance.now();
      while (rings.length && now - rings[0].t > 1600) rings.shift();
      if (keep) head = (head + 1) % POINTS;

      for (let i = 0; i < N; i++) {
        let x = px[i];
        let y = py[i] - slide;
        const a = (Math.sin(x * 0.0032 + t * 0.12) + Math.cos(y * 0.0041 - t * 0.1) + Math.sin((x + y) * 0.0017)) * 1.7;
        let vx = Math.cos(a) * 1.7 * mode.turb + mode.x;
        let vy = Math.sin(a) * 1.7 * mode.turb + mode.y;
        if (mode.hand > 0.02) {
          const dx = x - hand.x;
          const dy = y - hand.y;
          const d = Math.sqrt(dx * dx + dy * dy) + 1;
          const s = Math.exp(-d / 230) * 4.2 * mode.hand;
          vx -= (dy / d) * s;
          vy += (dx / d) * s;
        }
        if (whirl) {
          const dx = x - wx;
          const dy = y - wy;
          const d = Math.sqrt(dx * dx + dy * dy) + 1;
          const s = Math.exp(-Math.max(0, d - wr) / 420) * 5 * mode.whirl;
          const pull = clamp((d - wr - 30) / 260, -1, 1) * 1.5 * mode.whirl * Math.exp(-d / 900);
          vx += (dy / d) * s - (dx / d) * pull;
          vy += (-dx / d) * s - (dy / d) * pull;
        }
        for (const r of rings) {
          const age = (now - r.t) / 1000;
          const dx = x - r.x;
          const dy = y - r.y;
          const d = Math.sqrt(dx * dx + dy * dy) + 1;
          const s = Math.exp(-(((d - age * 760) / 90) ** 2)) * 7 * (1 - age / 1.6);
          vx += (dx / d) * s;
          vy += (dy / d) * s;
        }
        // Around the rocks: lose what points into them, keep what runs along.
        let clear = 1;
        for (const b of boxes) {
          const ox = Math.max(Math.abs(x - b.cx) - b.hw + b.round, 0);
          const oy = Math.max(Math.abs(y - b.cy) - b.hh + b.round, 0);
          if (ox > REACH + b.round || oy > REACH + b.round) continue;
          const o = Math.sqrt(ox * ox + oy * oy);
          const d = Math.max(0, o - b.round);
          if (d > REACH) continue;
          let nx: number;
          let ny: number;
          if (o > 0.01) {
            nx = (Math.sign(x - b.cx) * ox) / o;
            ny = (Math.sign(y - b.cy) * oy) / o;
          } else {
            const ix = b.hw - Math.abs(x - b.cx);
            const iy = b.hh - Math.abs(y - b.cy);
            nx = ix < iy ? Math.sign(x - b.cx) || 1 : 0;
            ny = ix < iy ? 0 : Math.sign(y - b.cy) || 1;
          }
          const g = (1 - d / REACH) ** 2;
          const into = vx * nx + vy * ny;
          if (into < 0) {
            // Turn the lost speed along the edge. Head on, it splits at the
            // middle and leaves by the nearer end instead of piling up.
            const along = -ny * vx + nx * vy;
            const place = -ny * (x - b.cx) + nx * (y - b.cy);
            const side = Math.sign(Math.abs(along) > -into * 1.4 ? along : place) || 1;
            const go = -into * g * 1.25 + (along * side < 0 ? -along * side * g * 1.5 : 0);
            vx += -nx * into * g - ny * side * go;
            vy += -ny * into * g + nx * side * go;
          }
          vx += nx * g * 0.5;
          vy += ny * g * 0.5;
          clear = Math.min(clear, clamp((d - 3) / 16));
        }
        x += vx * speed[i] * f;
        y += vy * speed[i] * f;
        px[i] = x;
        py[i] = y;
        near[i] += (clear - near[i]) * 0.3;
        life[i] -= f;

        const row = i * POINTS;
        if (slide) for (let k = 0; k < POINTS; k++) past[(row + k) * 4 + 1] -= slide;
        let alpha = clamp((full[i] - life[i]) / 24) * clamp(life[i] / 36) * near[i] * (kind[i] ? 0.62 : 0.8);
        if (face && covered(x, y)) alpha *= 1 - mode.face;
        const p = (row + head) * 4;
        past[p] = x;
        past[p + 1] = y;
        past[p + 2] = alpha;
        past[p + 3] = kind[i];
        if (life[i] <= 0 || x < -90 || x > w + 90 || y < -90 || y > h + 90) place(i, false);
      }
    }

    function draw(t: number) {
      let n = 0;
      for (let i = 0; i < N; i++) {
        const row = i * POINTS;
        let b = (row + head) * 4;
        for (let k = 1; k < POINTS; k++) {
          const a = (row + ((head - k + POINTS) % POINTS)) * 4;
          const al = Math.min(past[a + 2], past[b + 2]) * (1 - k / POINTS);
          if (al > 0.015) {
            out[n] = past[a];
            out[n + 1] = past[a + 1];
            out[n + 2] = past[b];
            out[n + 3] = past[b + 1];
            out[n + 4] = al > 1 ? 1 : al;
            out[n + 5] = past[b + 3];
            out[n + 6] = past[b + 3] ? 0.45 : 0.76;
            n += STRIDE;
          }
          b = a;
        }
      }
      n = drawFace(n, t);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.uniform3f(uA, colour[0][0] / 255, colour[0][1] / 255, colour[0][2] / 255);
      gl!.uniform3f(uB, colour[1][0] / 255, colour[1][1] / 255, colour[1][2] / 255);
      gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, out.subarray(0, n));
      inst!.drawArraysInstancedANGLE(gl!.TRIANGLE_STRIP, 0, 4, n / STRIDE);
    }

    read(1);
    for (let i = 0; i < N; i++) place(i, true);

    if (still) {
      // One finished picture behind the top of the page, and no movement.
      for (let k = 0; k < 90; k++) step(k / 60, 1, k % 3 === 0);
      draw(0);
      const retone = () => read(1);
      addEventListener("scroll", retone, { passive: true });
      return () => {
        watch.disconnect();
        removeEventListener("scroll", retone);
        root.style.removeProperty("--bg");
        root.style.removeProperty("--fg");
      };
    }

    let raf = 0;
    let tick = 0;
    let before = performance.now();
    const born = before;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const passed = (ms - before) / 16.67;
      const f = clamp(passed, 0.2, 2.4);
      before = ms;
      // In real time, so a slow device changes colour as quickly as a fast one.
      read(1 - Math.exp(-passed / 22));
      if (!live) {
        lastY = scrollY;
        return;
      }
      if (ms - hand.last > 2600) {
        hand.tx = w * (0.55 + 0.3 * Math.sin(ms / 2300));
        hand.ty = h * (0.48 + 0.26 * Math.sin(ms / 1500 + 1));
      }
      const ease = ms - hand.last > 2600 ? 0.025 : 0.14;
      hand.x += (hand.tx - hand.x) * ease * f;
      hand.y += (hand.ty - hand.y) * ease * f;
      // The first second runs fast, so the page opens with a rush.
      const open = 1 + 3.2 * Math.max(0, 1 - (ms - born) / 1500);
      tick += f;
      const keep = tick >= 2.6;
      if (keep) tick = 0;
      step(ms / 1000, Math.min(f * open, 5) * (1 + Math.min(1.4, Math.abs(rush) / 26)), keep);
      draw(ms / 1000);
    };
    raf = requestAnimationFrame(loop);
    const resize = () => {
      size();
      void readFace();
    };
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", press, { passive: true });
    addEventListener("splash", splash);
    canvas.dataset.live = "true";
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      root.style.removeProperty("--bg");
      root.style.removeProperty("--fg");
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", press);
      removeEventListener("splash", splash);
      for (const b of [quad, buffer]) gl.deleteBuffer(b);
      gl.deleteProgram(program);
    };
  }, [path]);

  return <canvas ref={ref} aria-hidden="true" className="flow no-print" />;
}
