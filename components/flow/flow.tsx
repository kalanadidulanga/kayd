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

const SLOTS = 14; // pieces per trail
const STRIDE = 5; // x0 y0 x1 y1, then alpha with the kind added on as 2
const REACH = 74; // how far a rock is felt

/* A piece of a trail, or of a line in the portrait, is a quad in CSS pixels.
   Both end in the same way, so they share this and the fragment shader. */
const QUAD = `attribute vec2 q;uniform vec2 R;varying float al,kd,ed,wd;
void quad(vec2 a,vec2 b,float w,float o,float k){vec2 d=b-a;float l=max(length(d),.001);vec2 n=vec2(-d.y,d.x)/l;wd=w;al=o;kd=k;ed=q.y*(w+.7);
vec2 p=mix(a,b,q.x)+n*ed+d/l*(q.x-.5)*.6;gl_Position=o<.015?vec4(2,2,2,1):vec4(p/R*vec2(2,-2)+vec2(-1,1),0,1);}`;
/* Trails keep their height on the page (S is how far it has moved), so a piece
   is sent to the graphics chip once and never touched again. */
const TRAIL = `${QUAD}attribute vec4 s;attribute float a;uniform float S,G;
void main(){float k=step(1.5,a);quad(s.xy-vec2(0,S),s.zw-vec2(0,S),mix(.76,.45,k),(a-2.*k)*G,k);}`;
/* The portrait: level lines, thicker where the photo is brighter. */
const FACE = `${QUAD}attribute vec4 s;uniform vec4 B;uniform vec3 H;uniform float V;
vec2 at(float u){float x=B.x+u*B.z,y=B.y+s.z*B.w+sin(x*.012+H.z*.9+s.z*10.5)*1.1;vec2 d=vec2(x,y)-H.xy;return vec2(x,y+exp(-dot(d,d)/9000.)*sin(d.x*.05+H.z*4.)*min(9.,B.z*.012));}
void main(){quad(at(s.x),at(s.y),s.w*B.w,clamp(V*1.5-s.y*.5,0.,1.),1.);}`;
const FRAG = `precision mediump float;uniform vec3 A,C;varying float al,kd,ed,wd;
void main(){float c=al*clamp(wd+.5-abs(ed),0.,1.)*min(1.,.35+wd*1.3);gl_FragColor=vec4(mix(A,C,kd)*c,c);}`;

/* How much to draw. A device that cannot keep up moves down a step: fewer
   trails, a coarser canvas and, last, every other frame. */
const STEPS = [
  { trails: 1, dpr: 2, wait: 0 },
  { trails: 0.75, dpr: 1.5, wait: 0 },
  { trails: 0.55, dpr: 1.15, wait: 0 },
  { trails: 0.4, dpr: 0.85, wait: 30 },
];
const SLOW = 24; // ms a frame: under about 42 a second
/** Kept between pages, so a slow phone does not have to find out again. */
let level = -1;

export function Flow() {
  const path = usePathname();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const still = calm();
    let gone = false;
    // Opaque is cheaper to put on screen. The still picture scrolls away with
    // the top of the page, so that one stays see-through.
    const gl = canvas.getContext("webgl", { alpha: still, antialias: false, depth: false, stencil: false });
    const inst = gl?.getExtension("ANGLE_instanced_arrays");
    if (!gl || !inst) return;
    const root = document.documentElement;

    const build = (vertex: string, inputs: string[], uniforms: string[]) => {
      const program = gl.createProgram()!;
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      inputs.forEach((name, i) => gl.bindAttribLocation(program, i, name));
      gl.linkProgram(program);
      return { program, u: Object.fromEntries(uniforms.map((n) => [n, gl.getUniformLocation(program, n)])) };
    };
    const trail = build(TRAIL, ["q", "s", "a"], ["R", "A", "C", "S", "G"]);
    const kin = document.querySelector("[data-face]") ? build(FACE, ["q", "s"], ["R", "A", "C", "B", "H", "V"]) : null;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let w = innerWidth;
    let h = innerHeight;
    const small = w < 768;
    if (level < 0) {
      level = small ? ((navigator.hardwareConcurrency || 8) <= 4 ? 2 : 1) : 0;
      try {
        level = Math.max(level, Math.min(STEPS.length - 1, Number(sessionStorage.getItem("flow")) || 0));
      } catch {}
    }
    const N = Math.round(clamp((w * h) / 460, small ? 1000 : 1100, small ? 1100 : 4600));
    let count = N;
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const life = new Float32Array(N);
    const full = new Float32Array(N);
    const near = new Float32Array(N);
    const speed = Float32Array.from({ length: N }, () => 0.75 + Math.random() * 0.55);
    const kind = Uint8Array.from({ length: N }, () => (Math.random() > 0.6 ? 1 : 0));
    // Where each trail's newest piece starts: x, y on the page, alpha.
    const from = new Float32Array(N * 3);
    const glow = new Float32Array(N); // how bright each trail is now
    let head = 0;
    let slid = 0;
    const out = new Float32Array(N * STRIDE);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // One buffer for each age. Only the newest is written; the rest just fade.
    const slots = Array.from({ length: SLOTS }, () => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW);
      return b;
    });
    const lines = gl.createBuffer();
    let lineCount = 0;
    gl.enableVertexAttribArray(1);
    gl.enableVertexAttribArray(2);
    inst.vertexAttribDivisorANGLE(1, 1);
    inst.vertexAttribDivisorANGLE(2, 1);

    function size() {
      const { trails, dpr: most } = STEPS[level];
      const dpr = Math.min(devicePixelRatio || 1, most);
      w = innerWidth;
      h = still ? innerHeight : canvas.clientHeight || innerHeight;
      count = Math.round(N * trails);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      gl!.viewport(0, 0, canvas.width, canvas.height);
    }
    size();

    // What the page asks for.
    const sections = [...document.querySelectorAll<HTMLElement>("[data-flow]")];
    type Rock = { el: HTMLElement; pad: number; fixed: boolean; x: number; y: number; w: number; h: number };
    const find = () =>
      [...document.querySelectorAll<HTMLElement>("[data-rock], .top-flow :is(h1, p, ul, dl, form, .key, .link, .photo)")].map(
        (el): Rock => ({ el, pad: Number(el.dataset.rock ?? 8), fixed: !!el.closest(".head"), x: 0, y: 0, w: 0, h: 0 })
      );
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
      inside = mine;
      // Lines close enough to read as a photo, and no finer than the screen.
      const rows = small ? [150, 150, 130, 115][level] : 210;
      const cols = small ? 110 : 150;
      const cells: number[] = [];
      for (let r = 0; r < rows; r++) {
        const v = (((r + 0.5) / rows) * FH) | 0;
        for (let c = 0; c < cols; c++) {
          const lit = l[v * FW + ((((c + 0.5) / cols) * FW) | 0)];
          if (lit <= 0.02) continue;
          // Where the light hardly changes, one longer piece does for several.
          const n = cells.length;
          const thick = (lit * 0.5) / rows;
          const run = n && small && cells[n - 3] === c / cols && cells[n - 2] === (r + 0.5) / rows && c / cols - cells[n - 4] < 0.055;
          if (run && Math.abs(cells[n - 1] - thick) * rows < 0.035) cells[n - 3] = (c + 1) / cols;
          else cells.push(c / cols, (c + 1) / cols, (r + 0.5) / rows, thick);
        }
      }
      if (gone || gl!.isContextLost()) return;
      gl!.bindBuffer(gl!.ARRAY_BUFFER, lines);
      gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(cells), gl!.STATIC_DRAW);
      lineCount = cells.length / 4;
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
      from[i * 3] = x;
      from[i * 3 + 1] = y + slid;
      from[i * 3 + 2] = glow[i] = 0;
      out.set([x, y + slid, x, y + slid, kind[i] * 2], i * STRIDE);
    }

    let boxes: { l: number; t: number; r: number; b: number; cx: number; cy: number; hw: number; hh: number; round: number }[] = [];
    const worn: string[] = [];
    let live = true;
    let measured = -1e9;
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
        measured = -1e9;
      }
      face = portrait && mode.face > 0.02 ? portrait.getBoundingClientRect() : null;
      if (face && (face.bottom < 0 || face.top > h)) face = null;
      // On a phone nothing moves but the page, so measuring now and then will do.
      const now = performance.now();
      const fresh = !small || now - measured > 300;
      if (fresh) measured = now;
      boxes = [];
      for (const k of rocks) {
        const off = k.fixed ? 0 : scrollY;
        if (fresh) {
          const r = k.el.getBoundingClientRect();
          k.x = r.left;
          k.y = r.top + off;
          k.w = r.width;
          k.h = r.height;
        }
        const top = k.y - off;
        if (top + k.h < -REACH || top > h + REACH || k.x + k.w < -REACH || k.x > w + REACH || !k.w) continue;
        const p = k.pad;
        boxes.push({ l: k.x - p, r: k.x + k.w + p, t: top - p, b: top + k.h + p, cx: k.x + k.w / 2, cy: top + k.h / 2, hw: k.w / 2 + p, hh: k.h / 2 + p, round: k.el === eye ? k.w / 2 + p : 14 });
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
      slid += slide;
      if (keep) head = (head + 1) % SLOTS;

      for (let i = 0; i < count; i++) {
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

        let alpha = clamp((full[i] - life[i]) / 24) * clamp(life[i] / 36) * near[i] * (kind[i] ? 0.62 : 0.8);
        if (face && covered(x, y)) alpha *= 1 - mode.face;
        const n = i * STRIDE;
        const s = i * 3;
        if (keep) {
          // The next piece starts where the last one ended.
          from[s] = out[n + 2];
          from[s + 1] = out[n + 3];
          from[s + 2] = glow[i];
        }
        glow[i] = alpha;
        out[n] = from[s];
        out[n + 1] = from[s + 1];
        out[n + 2] = x;
        out[n + 3] = y + slid;
        out[n + 4] = Math.min(from[s + 2], alpha) + kind[i] * 2;
        if (life[i] <= 0 || x < -90 || x > w + 90 || y < -90 || y > h + 90) place(i, false);
      }
      gl!.bindBuffer(gl!.ARRAY_BUFFER, slots[head]);
      gl!.bufferData(gl!.ARRAY_BUFFER, out, gl!.DYNAMIC_DRAW);
    }

    function draw(t: number) {
      const [one, two, back] = colour;
      const dress = (u: Record<string, WebGLUniformLocation | null>) => {
        gl!.uniform2f(u.R, w, h);
        gl!.uniform3f(u.A, one[0] / 255, one[1] / 255, one[2] / 255);
        gl!.uniform3f(u.C, two[0] / 255, two[1] / 255, two[2] / 255);
      };
      if (still) gl!.clearColor(0, 0, 0, 0);
      else gl!.clearColor(Math.round(back[0]) / 255, Math.round(back[1]) / 255, Math.round(back[2]) / 255, 1);
      gl!.clear(gl!.COLOR_BUFFER_BIT);

      gl!.useProgram(trail.program);
      dress(trail.u);
      gl!.uniform1f(trail.u.S, slid);
      for (let k = SLOTS - 1; k >= 0; k--) {
        gl!.bindBuffer(gl!.ARRAY_BUFFER, slots[(head - k + SLOTS) % SLOTS]);
        gl!.vertexAttribPointer(1, 4, gl!.FLOAT, false, STRIDE * 4, 0);
        gl!.vertexAttribPointer(2, 1, gl!.FLOAT, false, STRIDE * 4, 16);
        gl!.uniform1f(trail.u.G, 1 - (k + 1) / (SLOTS + 1));
        inst!.drawArraysInstancedANGLE(gl!.TRIANGLE_STRIP, 0, 4, count);
      }

      if (kin && face && lineCount) {
        gl!.useProgram(kin.program);
        dress(kin.u);
        gl!.uniform4f(kin.u.B, face.left, face.top, face.width, face.height);
        gl!.uniform3f(kin.u.H, hand.x, hand.y, t % 6283);
        gl!.uniform1f(kin.u.V, mode.face);
        gl!.bindBuffer(gl!.ARRAY_BUFFER, lines);
        gl!.vertexAttribPointer(1, 4, gl!.FLOAT, false, 0, 0);
        inst!.drawArraysInstancedANGLE(gl!.TRIANGLE_STRIP, 0, 4, lineCount);
      }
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
        gone = true;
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
    let shown = true;
    let last = before;
    const times: number[] = [];

    /** Watches real frame times, and draws less once most of them run long. */
    function pace(ms: number) {
      const took = ms - last;
      last = ms;
      // Not while the page is still opening, nor over a pause such as a hidden tab.
      if (ms - born < 1000 || took > 400 || level === STEPS.length - 1) return;
      times.push(took);
      // A dozen frames settle it when they are far too long; close calls take more.
      if (times.length !== 12 && times.length < 45) return;
      const middle = [...times].sort((a, b) => a - b)[times.length >> 1];
      if (times.length === 12 && middle < 45) return;
      times.length = 0;
      if (middle <= SLOW) return;
      level = Math.min(STEPS.length - 1, level + (middle > 50 ? 2 : 1));
      size();
      if (small) void readFace();
      try {
        sessionStorage.setItem("flow", String(level));
      } catch {}
    }

    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      pace(ms);
      // No faster than about 60 a second on a phone: it only costs battery.
      if (ms - before < Math.max(STEPS[level].wait, small ? 10 : 0)) return;
      const passed = (ms - before) / 16.67;
      const f = clamp(passed, 0.2, 2.4);
      before = ms;
      // In real time, so a slow device changes colour as quickly as a fast one.
      read(1 - Math.exp(-passed / 22));
      if (live !== shown) canvas.style.visibility = (shown = live) ? "" : "hidden";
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
      // A phone's address bar sliding away is not a new size.
      if (innerWidth === w && (canvas.clientHeight || h) === h) return;
      size();
      measured = -1e9;
      void readFace();
    };
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", press, { passive: true });
    addEventListener("splash", splash);
    // The phone took its graphics memory back: carry on without the picture.
    const lost = () => {
      cancelAnimationFrame(raf);
      canvas.style.visibility = "hidden";
      root.style.removeProperty("--bg");
      root.style.removeProperty("--fg");
      const retone = () => read(1);
      addEventListener("scroll", retone, { passive: true });
      unlost = () => removeEventListener("scroll", retone);
    };
    let unlost = () => {};
    canvas.addEventListener("webglcontextlost", lost);
    canvas.dataset.live = "true";
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      root.style.removeProperty("--bg");
      root.style.removeProperty("--fg");
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", press);
      removeEventListener("splash", splash);
      canvas.removeEventListener("webglcontextlost", lost);
      unlost();
      canvas.style.visibility = "";
      for (const b of [quad, lines, ...slots]) gl.deleteBuffer(b);
      gl.deleteProgram(trail.program);
      if (kin) gl.deleteProgram(kin.program);
    };
  }, [path]);

  return <canvas ref={ref} aria-hidden="true" className="flow no-print" />;
}
