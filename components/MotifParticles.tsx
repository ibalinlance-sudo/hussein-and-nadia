"use client";
import { useEffect, useRef } from "react";

/** Motif-coloured particles over the whole page, in three depths:
 *  - far: a few large, soft, out-of-focus discs of light (bokeh) that barely move;
 *  - mid: glowing specks of sage, champagne, gold and ivory rising slowly;
 *  - near: small crisp sparkles that now and then flash into a four-point glint, and tiny leaves and petals that
 *    tumble down, turning in 3D as they fall.
 *  A slow breeze sways them all; scrolling moves each layer by its depth (parallax); a cursor or finger gently
 *  parts the near ones. They fade in and out (never pop), are drawn from cached sprites (cheap on phones), stop
 *  when the tab is hidden, never take a tap, and stay off for visitors who ask for less motion. */

const GLOW = ["#a7b59a", "#8c9c7e", "#e6d5b5", "#d9c39a", "#b9a37a", "#fffaf0"];
const LEAF = ["#9fae8f", "#8a9a79", "#e3d2ae", "#efe6d2"];
type Kind = "bokeh" | "speck" | "spark" | "leaf";
type P = {
  kind: Kind; x: number; y: number; vx: number; vy: number; r: number; depth: number; c: string;
  life: number; max: number; a: number; ph: number; spin: number; rot: number; tumble: number; glint: number;
};
const R = Math.random;
const between = (a: number, b: number) => a + R() * (b - a);

/** a soft round glow of one colour, drawn once and reused */
function glowSprite(color: string, size: number, soft: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, color); grd.addColorStop(soft, color + "99"); grd.addColorStop(1, color + "00");
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  return c;
}

export default function MotifParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const specks = new Map(GLOW.map((c) => [c, glowSprite(c, 64, 0.32)]));
    const bokeh = new Map(GLOW.map((c) => [c, glowSprite(c, 128, 0.6)]));
    let W = 0, H = 0, raf = 0, last = 0, clock = 0, lastY = window.scrollY, scrollV = 0;
    let ps: P[] = [];
    let pointer: { x: number; y: number; t: number } | null = null;

    const make = (kind: Kind, anywhere: boolean): P => {
      const depth = kind === "bokeh" ? between(0.12, 0.25) : kind === "speck" ? between(0.35, 0.7) : between(0.75, 1);
      const p: P = {
        kind, depth, x: R() * W, y: anywhere ? R() * H : 0, vx: 0, vy: 0,
        r: kind === "bokeh" ? between(18, 42) : kind === "speck" ? between(1.2, 2.8) : kind === "spark" ? between(0.8, 1.5) : between(3.2, 5.6),
        c: kind === "leaf" ? LEAF[Math.floor(R() * LEAF.length)] : GLOW[Math.floor(R() * GLOW.length)],
        life: anywhere ? R() * 8 : 0, max: between(9, 20), a: kind === "bokeh" ? between(0.08, 0.16) : kind === "leaf" ? between(0.5, 0.8) : between(0.4, 0.85),
        ph: R() * 6.28, spin: between(-1, 1), rot: R() * 6.28, tumble: between(0.6, 1.6), glint: between(2, 9),
      };
      // leaves fall from above; the rest rise from below
      if (!anywhere) p.y = kind === "leaf" ? -12 : H + 12;
      return p;
    };
    const size = () => {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const area = (W * H) / 100000; // ~3.3 on a phone, ~13 on a desktop
      const count = (k: Kind, per: number, lo: number, hi: number) => Array.from({ length: Math.round(Math.min(hi, Math.max(lo, area * per))) }, () => make(k, true));
      ps = [...count("bokeh", 0.7, 3, 8), ...count("speck", 3.2, 14, 36), ...count("spark", 1.6, 7, 18), ...count("leaf", 0.55, 3, 8)];
    };
    size();

    const frame = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t; clock += dt;
      const dy = window.scrollY - lastY; lastY = window.scrollY;
      scrollV += (dy / Math.max(dt, 0.001) - scrollV) * (1 - Math.exp(-6 * dt));
      // a slow breeze across the page, changing gently over time
      const breeze = Math.sin(clock * 0.13) * 7 + Math.sin(clock * 0.37 + 1.3) * 4;
      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < ps.length; i++) {
        let p = ps[i];
        p.life += dt; p.ph += dt;
        // own drift: specks and sparks rise, leaves fall and swing, bokeh barely moves
        const rise = p.kind === "leaf" ? 16 + 10 * p.depth : p.kind === "bokeh" ? -3 : -(5 + 14 * p.depth);
        const swing = p.kind === "leaf" ? Math.sin(p.ph * p.tumble) * 22 : Math.sin(p.ph * 0.6 + p.rot) * 6;
        let ax = (breeze * p.depth + swing - p.vx) * 1.2, ay = (rise - p.vy) * 1.2;
        // a cursor or finger gently parts the nearer ones
        if (pointer && clock - pointer.t < 1.2 && p.kind !== "bokeh") {
          const ddx = p.x - pointer.x, ddy = p.y - pointer.y, d = Math.hypot(ddx, ddy);
          if (d < 130 && d > 0) { const k = (1 - d / 130) * 260 * p.depth; ax += (ddx / d) * k; ay += (ddy / d) * k; }
        }
        p.vx += ax * dt; p.vy += ay * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt - dy * 0.35 * p.depth; // the page scroll moves each layer by its depth
        if (p.x < -50) p.x += W + 100; else if (p.x > W + 50) p.x -= W + 100;
        if (p.y < -60 || p.y > H + 60 || p.life > p.max) { ps[i] = p = make(p.kind, false); if (scrollV > 40 && p.kind !== "leaf") p.y = -10; }

        // fade in at birth, out at the end of its life, and twinkle a little
        const fade = Math.min(1, p.life / 1.6, (p.max - p.life) / 2);
        const tw = p.kind === "bokeh" ? 1 : 0.72 + 0.28 * Math.sin(p.ph * 2.2 + p.rot);
        const alpha = Math.max(0, p.a * fade * tw);
        if (alpha < 0.01) continue;
        ctx.globalAlpha = alpha;

        if (p.kind === "bokeh" || p.kind === "speck") {
          const s = p.kind === "bokeh" ? p.r * 2 : p.r * 6, img = (p.kind === "bokeh" ? bokeh : specks).get(p.c)!;
          ctx.drawImage(img, p.x - s / 2, p.y - s / 2, s, s);
        } else if (p.kind === "spark") {
          const s = p.r * 7;
          ctx.drawImage(specks.get(p.c)!, p.x - s / 2, p.y - s / 2, s, s);
          // now and then a quick four-point glint
          const g = (p.ph % p.glint) / p.glint;
          if (g > 0.9) {
            const k = Math.sin(((g - 0.9) / 0.1) * Math.PI), len = p.r * 6 * k;
            ctx.strokeStyle = "#fffaf0"; ctx.lineWidth = 0.8; ctx.globalAlpha = alpha * k;
            ctx.beginPath(); ctx.moveTo(p.x - len, p.y); ctx.lineTo(p.x + len, p.y); ctx.moveTo(p.x, p.y - len); ctx.lineTo(p.x, p.y + len); ctx.stroke();
          }
        } else {
          // a leaf or petal tumbling: its width follows the turn, so it seems to turn over in the air
          p.rot += p.spin * dt;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + Math.sin(p.ph * p.tumble) * 0.6);
          ctx.scale(Math.max(0.15, Math.abs(Math.cos(p.ph * p.tumble * 1.3))), 1);
          ctx.fillStyle = p.c;
          ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.quadraticCurveTo(p.r * 0.75, 0, 0, p.r); ctx.quadraticCurveTo(-p.r * 0.75, 0, 0, -p.r); ctx.fill();
          ctx.globalAlpha = alpha * 0.5; ctx.strokeStyle = "#6f7f62"; ctx.lineWidth = 0.5;
          ctx.beginPath(); ctx.moveTo(0, -p.r * 0.8); ctx.lineTo(0, p.r * 0.8); ctx.stroke();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const onPointer = (e: PointerEvent) => { pointer = { x: e.clientX, y: e.clientY, t: clock }; };
    const onVis = () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onPointer); window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} className="motif-particles" aria-hidden />;
}
