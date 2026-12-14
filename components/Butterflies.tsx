"use client";
import { useEffect, useId, useRef, type CSSProperties } from "react";

/** Small butterflies in the invitation's colours (sage and champagne), to sit with the leaf corners.
 *  <Butterfly /> draws one: two wings that fold in 3D about the body.
 *  <Butterflies /> lets a few live in a section: each rests on a flower or a card edge, slowly opening and closing its wings,
 *  and takes off when the guest scrolls, taps or comes near with the pointer (or now and then by itself),
 *  flutters off on a wavering path and settles somewhere else.
 *  <EnvelopeButterflies /> is the little flight that rises out of the envelope as it opens. */

type Tone = "sage" | "gold";
const rand = (i: number, n: number) => { const x = Math.sin(i * 57.31 + n * 19.7) * 43758.5453; return x - Math.floor(x); };

/** One wing (the right one; the left is its mirror), body edge at x = 0: a broad forewing with a dark margin and a
 *  row of cream spots, a scalloped hindwing with a little tail and an eyespot, and fine veins. */
function Wing({ id }: { id: string }) {
  return (
    <svg className="bf-wing" viewBox="0 0 32 40" aria-hidden>
      <defs>
        <radialGradient id={id} cx="0" cy="0.45" r="1.02">
          <stop offset="0" className="bf-s0" /><stop offset="0.45" className="bf-s1" />
          <stop offset="0.78" className="bf-s2" /><stop offset="0.9" className="bf-s3" /><stop offset="1" className="bf-s3" />
        </radialGradient>
      </defs>
      <path className="bf-hind" fill={`url(#${id})`} d="M.5 19.2c4.6-.6 10.6.2 15.4 2.4 3.4 1.6 4.4 4.2 3 6.6.9 1.2.6 2.8-.8 3.6-.6 1.8-2.2 2.6-3.8 2.2l-1.6 4.8-1.4-4.2C8 33.6 5 31.4 3.2 28.4 1.6 25.8.8 22.6.5 19.2Z" />
      <path className="bf-fore" fill={`url(#${id})`} d="M.5 17C2.2 10.6 7.6 4 15.6 1.6 21.4-.2 27.6.4 30.2 2.2c.9 3.2-.4 7.4-3 10.8-3 3.8-7.6 6-12.6 6.6C9.6 20.2 4.6 19.6.5 18.6Z" />
      <path className="bf-vein" d="M.8 17.4C6.4 13.8 13.6 8.4 21.4 2.4M.8 17.8c6.6-1.8 14-5 21.8-10.2M.8 18.2c7.4.2 14.6-1 21-4.4M.8 19.6c4.4 3.6 8.6 8.4 11.4 13.6M.8 19.8c5.6 1.6 10.6 3.6 15 6.8" />
      <g className="bf-spots">
        <circle cx="27.4" cy="4.2" r="1" /><circle cx="28.2" cy="7.2" r=".75" /><circle cx="26.4" cy="10.2" r=".7" />
        <circle cx="23.4" cy="13.4" r=".65" /><circle cx="17.6" cy="29.8" r=".6" /><circle cx="15" cy="32.2" r=".55" />
      </g>
      <circle className="bf-eye" cx="14.6" cy="26.4" r="2" /><circle className="bf-pupil" cx="14.9" cy="26.1" r=".75" />
    </svg>
  );
}

export function Butterfly({ tone = "sage" }: { tone?: Tone }) {
  const id = "bfg" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <span className={`bf bf-${tone}`} aria-hidden>
      <span className="bf-l"><span className="bf-flip"><Wing id={id + "l"} /></span></span>
      <span className="bf-r"><Wing id={id + "r"} /></span>
      <svg className="bf-body" viewBox="0 0 8 40" aria-hidden>
        <path className="bf-ant" d="M4 13C3.3 9 2 5.2.7 2.6M4 13c.7-4 2-7.8 3.3-10.4" />
        <circle className="bf-club" cx=".75" cy="2.5" r=".7" /><circle className="bf-club" cx="7.25" cy="2.5" r=".7" />
        <ellipse cx="4" cy="13.2" rx="1.2" ry="1.3" /><ellipse cx="4" cy="17" rx="1.65" ry="3" />
        <path className="bf-abd" d="M4 19.6c1.4 0 1.6 2 1.4 5.2-.2 3.6-.7 7.2-1.4 9-.7-1.8-1.2-5.4-1.4-9-.2-3.2 0-5.2 1.4-5.2Z" />
      </svg>
    </span>
  );
}

type Pt = { x: number; y: number };
const TAU = Math.PI * 2;
const R = Math.random;
const between = (a: number, b: number) => a + R() * (b - a);
/** frame-rate independent easing: the share of the way to close in `dt` seconds at rate `k` */
const ease = (k: number, dt: number) => 1 - Math.exp(-k * dt);
const wrapPi = (a: number) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

type Mode = "rest" | "alert" | "fly" | "settle";
type Perch = Pt & { up: boolean };
type Life = {
  mode: Mode; pos: Pt; vel: Pt; head: number; ang: number; restAng: number;
  route: Perch[]; fear: number; flown: number; from: Pt; settleT: number; bob: number;
  // wings: a beat is a kick (up and forward); between beats it sinks; short glides now and then
  ph: number; hz: number; w: number; glide: number; zig: number; zigT: number;
  // rest
  restT: number; bask: number; nextFidget: number; flick: number; idle: number; alertT: number; cause: Pt | null;
  // personality
  beat: number; kick: number; nerve: number;
};

/** A few butterflies (2–3) that live in one section. `spots` are where they first rest: [left %, top %].
 *
 *  Mostly they rest: on the section's flower corners and on the top edges of its cards, basking with the wings half
 *  open, folding them, flicking them, turning about. Disturbed (a tap or a finger nearby, a scroll, a cursor
 *  coming close) they stiffen for an instant and burst away from the cause, then flutter to another perch close by
 *  and settle again within a few seconds. Very occasionally one hops to a new perch on its own.
 *
 *  The flight is a real butterfly's: every wingbeat is a little kick up and forward, gravity pulls it down between
 *  beats, so it bounces along; its heading zig-zags on quick, random turns; now and then it glides a moment on
 *  open wings. It all runs on delta time (the same at any frame rate) with momentum and drag, so nothing jumps. */
export function Butterflies({ seed = 1, spots, arrive = false }: { seed?: number; spots: [number, number][]; arrive?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLSpanElement | null)[]>([]);
  const spotKey = JSON.stringify(spots); // the parent may re-render often (the hero's countdown): keep the lives going

  useEffect(() => {
    const spots = JSON.parse(spotKey) as [number, number][];
    const root = box.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = root.parentElement ?? root;
    let W = root.clientWidth, H = root.clientHeight;
    let visible = false, raf = 0, last = 0, lastY = window.scrollY, scrollAcc = 0;

    const inside = (p: Pt, m = 12): Pt => ({ x: Math.min(W - m, Math.max(m, p.x)), y: Math.min(H - m, Math.max(m, p.y)) });
    const onScreen = (p: Pt) => { const r = root.getBoundingClientRect(); const y = r.top + p.y; return y > 0 && y < window.innerHeight; };

    /** every place in this section a butterfly could sit: among a flower corner's flowers, or on a card's top edge */
    const perches = (): Perch[] => {
      const r0 = root.getBoundingClientRect(), out: Perch[] = [];
      host.querySelectorAll<HTMLElement>(".corner").forEach((c) => {
        if (c.closest("section") !== host.closest("section") && c.closest("section") !== host) return;
        const r = c.getBoundingClientRect();
        if (!r.width) return;
        const left = r.left + r.width / 2 < r0.left + W / 2, top = r.top + r.height / 2 < r0.top + H / 2;
        for (let k = 0; k < 3; k++) {
          const u = between(0.14, 0.42), v = between(0.14, 0.42);
          out.push({ x: (left ? r.left + r.width * u : r.right - r.width * u) - r0.left, y: (top ? r.top + r.height * v : r.bottom - r.height * v) - r0.top, up: false });
        }
      });
      host.querySelectorAll<HTMLElement>(".sage-card, .invite-card, .venue, .story-card, .sd-cal, .dress-guide, .letter, .hero-inner .countdown").forEach((c) => {
        const r = c.getBoundingClientRect();
        if (r.width < 80) return;
        for (let k = 0; k < 2; k++) out.push({ x: r.left + r.width * between(0.12, 0.88) - r0.left, y: r.top - r0.top - 3, up: true });
      });
      return out.map((p) => ({ ...inside(p), up: p.up }));
    };
    /** somewhere to land: close by rather than far, not where it is, and away from whatever disturbed it */
    const perch = (from: Pt, away?: Pt): Perch => {
      const all = perches().filter((p) => Math.hypot(p.x - from.x, p.y - from.y) > 70 && (!away || Math.hypot(p.x - away.x, p.y - away.y) > 160));
      const near = all.filter((p) => onScreen(p));
      const pool = near.length ? near : all;
      if (!pool.length) return { ...inside({ x: from.x + between(-160, 160), y: from.y + between(-120, 60) }), up: false };
      // weight by closeness: most flights are short
      const ws = pool.map((p) => 1 / (60 + Math.hypot(p.x - from.x, p.y - from.y)) ** 1.5);
      let k = R() * ws.reduce((a, b) => a + b, 0);
      for (let i = 0; i < pool.length; i++) { k -= ws[i]; if (k <= 0) return pool[i]; }
      return pool[pool.length - 1];
    };

    const lives: Life[] = spots.map(([x, y]) => {
      const a = between(-40, 40);
      return {
        mode: "rest", pos: { x: (x / 100) * W, y: (y / 100) * H }, vel: { x: 0, y: 0 }, head: -Math.PI / 2, ang: a, restAng: a,
        route: [], fear: 0, flown: 0, from: { x: 0, y: 0 }, settleT: 0, bob: 0,
        ph: R() * TAU, hz: 7, w: between(20, 60), glide: 0, zig: 0, zigT: 0,
        restT: R() * 9, bask: between(16, 34), nextFidget: between(1.5, 5), flick: 0, idle: between(25, 60), alertT: 0, cause: null,
        beat: between(0.9, 1.12), kick: between(0.9, 1.1), nerve: between(0.8, 1.2),
      };
    });
    // start them on real perches near their spots, so none sits in mid-air
    lives.forEach((b) => { const p = perch(b.pos); if (Math.hypot(p.x - b.pos.x, p.y - b.pos.y) < 260) { b.pos = { x: p.x, y: p.y }; b.restAng = b.ang = p.up ? between(-20, 20) : between(-45, 45); } });

    const setMode = (b: Life, m: Mode) => { b.mode = m; els.current[lives.indexOf(b)]?.setAttribute("data-mode", m === "fly" || m === "settle" ? "fly" : "rest"); };

    const takeOff = (b: Life, away?: Pt, fright = 0.3) => {
      if (b.mode === "fly") { b.fear = Math.max(b.fear, fright); return; }
      const home = perch(b.pos, away);
      let first: Perch | null = null;
      if (away) {
        const dx = b.pos.x - away.x, dy = b.pos.y - away.y, d = Math.hypot(dx, dy) || 1;
        first = { ...inside({ x: b.pos.x + (dx / d) * between(80, 150), y: b.pos.y + (dy / d) * 60 - between(60, 120) }), up: false };
        b.head = Math.atan2(dy / d - 0.8, dx / d);
        b.vel = { x: (dx / d) * 120 * fright, y: -140 * fright }; // the burst off the perch
      } else {
        b.head = -Math.PI / 2 + between(-0.8, 0.8);
        b.vel = { x: Math.cos(b.head) * 40, y: -70 };
      }
      b.route = first ? [first, home] : [home];
      b.fear = fright; b.flown = 0; b.glide = 0; b.zigT = 0; b.cause = null;
      setMode(b, "fly");
    };
    /** something moved near it: it stiffens for an instant (wings shut), then bursts away */
    const disturb = (b: Life, p: Pt | null, fright: number) => {
      if (b.mode === "fly" || b.mode === "settle") { b.fear = Math.max(b.fear, fright * 0.8); return; }
      if (b.mode === "alert") return;
      b.mode = "alert"; b.alertT = between(0.05, 0.22) / b.nerve; b.cause = p; b.fear = fright;
    };

    const step = (b: Life, i: number, dt: number) => {
      const el = els.current[i];
      if (!el) return;
      let alt = 0, bob = 0;

      if (b.mode === "fly") {
        b.flown += dt;
        b.fear = Math.max(0, b.fear - dt * 0.5);
        const goal = b.route[0];
        const dx = goal.x - b.pos.x, dy = goal.y - b.pos.y, dist = Math.hypot(dx, dy);
        const final = b.route.length === 1, near = final && dist < 70;

        // zig-zags: a fresh random turn every fraction of a second, sharper the further from the goal
        b.zigT -= dt;
        if (b.zigT <= 0) { b.zigT = between(0.1, 0.42); b.zig = between(-1, 1) * (near ? 0.45 : 1.15) * (0.8 + b.fear * 0.4); }
        const want = Math.atan2(dy, dx) + b.zig;
        b.head += wrapPi(want - b.head) * ease(near ? 7 : 11, dt);

        // the beats: each downstroke a kick up and forward; quicker beats when scared, softer when about to land
        const hz = (near ? 5 : 5.8 + b.fear * 4) * b.beat;
        if (b.glide > 0) {
          b.glide -= dt;
          b.w += (30 + Math.sin(b.flown * 30) * 2 - b.w) * ease(10, dt);
        } else {
          const before = b.ph;
          b.ph += TAU * hz * dt;
          if (Math.floor((before + Math.PI / 2) / TAU) !== Math.floor((b.ph + Math.PI / 2) / TAU)) {
            const f = (near ? 34 + Math.min(1, dist / 70) * 20 : 62 + b.fear * 55) * b.kick * between(0.85, 1.15);
            b.vel.x += Math.cos(b.head) * f;
            b.vel.y += Math.sin(b.head) * f - (near ? 52 : 66) * between(0.8, 1.2);
            // after a run of beats, sometimes a moment's glide on open wings
            if (!near && b.fear < 0.35 && R() < 0.07) b.glide = between(0.12, 0.3);
          }
          b.w += (46 + 40 * Math.sin(b.ph) - b.w) * ease(45, dt);
        }
        // gravity between beats, and the air's drag
        b.vel.y += (b.glide > 0 ? 150 : 430) * dt;
        const drag = Math.exp(-2.7 * dt);
        b.vel.x *= drag; b.vel.y *= drag;
        // shy of the section's edges
        const m = 40;
        if (b.pos.x < m) b.vel.x += (m - b.pos.x) * 12 * dt;
        if (b.pos.x > W - m) b.vel.x -= (b.pos.x - (W - m)) * 12 * dt;
        if (b.pos.y < m) b.vel.y += (m - b.pos.y) * 12 * dt;
        if (b.pos.y > H - m) b.vel.y -= (b.pos.y - (H - m)) * 12 * dt;
        b.pos = inside({ x: b.pos.x + b.vel.x * dt, y: b.pos.y + b.vel.y * dt }, 2);

        const sp = Math.hypot(b.vel.x, b.vel.y);
        alt = Math.min(1, 0.35 + sp / 260);
        // the body rises on each downstroke and dips on the upstroke: the bouncing you see in a real one
        bob = b.glide > 0 ? 0 : Math.cos(b.ph) * (near ? 3 : 6 - b.fear * 2);
        // body turns with its heading (quickly, as they do), never snapping
        b.ang += wrapPi(((b.head * 180) / Math.PI + 90 - b.ang) * (Math.PI / 180)) * (180 / Math.PI) * ease(10, dt);

        if (!final && dist < 45) b.route.shift();
        // close enough (or flying a long time): drift the last little way in and settle
        else if (final && (dist < 30 || b.flown > 4.5)) { b.mode = "settle"; b.settleT = 0; b.from = { ...b.pos }; }
      } else if (b.mode === "settle") {
        // the last few pixels on to the perch, wings slowing, then still
        b.settleT += dt;
        const span = Math.min(0.9, 0.3 + Math.hypot(b.route[0].x - b.from.x, b.route[0].y - b.from.y) / 260);
        const k = Math.min(1, b.settleT / span), e = 1 - (1 - k) ** 3, goal = b.route[0];
        b.pos = { x: b.from.x + (goal.x - b.from.x) * e, y: b.from.y + (goal.y - b.from.y) * e };
        b.ph += TAU * 5 * dt; b.w += (46 + 34 * Math.sin(b.ph) * (1 - k) - b.w) * ease(30, dt);
        alt = 0.35 * (1 - k);
        if (k >= 1) {
          setMode(b, "rest");
          b.vel = { x: 0, y: 0 }; b.restT = 0; b.idle = between(25, 70); b.nextFidget = between(1, 2.5);
          b.restAng = goal.up ? between(-18, 18) : between(-50, 50); b.bask = between(14, 36); b.w = 80;
        }
      } else if (b.mode === "alert") {
        b.alertT -= dt; b.w += (86 - b.w) * ease(25, dt);
        if (b.alertT <= 0) { b.mode = "rest"; takeOff(b, b.cause ?? undefined, b.fear); }
      } else {
        // resting: basking with the wings half open, folding them now and then, the odd flick, turning about
        b.restT += dt; b.idle -= dt;
        const cycle = b.restT % 11;
        let target = cycle < 7 ? b.bask + Math.sin(b.restT * 0.9) * 3 : cycle < 8.4 ? 80 : cycle < 9.3 ? 48 : 76;
        if (b.flick > 0) { b.flick -= dt; target = 72; }
        b.w += (target - b.w) * ease(b.flick > 0 ? 18 : 2.6, dt);
        if (b.restT > b.nextFidget) {
          b.nextFidget = b.restT + between(2.5, 7);
          if (R() < 0.4) b.restAng += between(-30, 30); else if (R() < 0.5) b.flick = 0.16;
        }
        b.ang += wrapPi((b.restAng - b.ang) * (Math.PI / 180)) * (180 / Math.PI) * ease(2.4, dt);
        if (b.idle <= 0) { if (visible && onScreen(b.pos) && R() < 0.4) takeOff(b, undefined, 0.1); else b.idle = between(20, 45); }
      }

      b.bob += (bob - b.bob) * ease(60, dt); // eased, so the bob fades out on landing instead of snapping
      el.style.setProperty("--w", `${b.w.toFixed(1)}deg`);
      el.style.setProperty("--wr", `${(b.w + (b.mode === "fly" ? Math.sin(b.ph * 1.7) * 2.5 : 0)).toFixed(1)}deg`);
      el.style.setProperty("--alt", alt.toFixed(2));
      el.style.transform = `translate3d(${b.pos.x.toFixed(1)}px, ${(b.pos.y + b.bob).toFixed(1)}px, 0) rotate(${b.ang.toFixed(1)}deg)`;
    };

    const frame = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; // capped, so a stalled tab can't make it leap
      last = t;
      lives.forEach((b, i) => step(b, i, dt));
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };

    const local = (x: number, y: number): Pt => { const r = root.getBoundingClientRect(); return { x: x - r.left, y: y - r.top }; };
    const near = (p: Pt, reach: number, fright: number) => lives.forEach((b) => {
      const d = Math.hypot(b.pos.x - p.x, b.pos.y - p.y);
      if (d < reach) disturb(b, p, fright * (1 - (d / reach) * 0.4));
    });
    const onDown = (e: PointerEvent) => {
      if (!visible) return;
      const p = local(e.clientX, e.clientY);
      near(p, 280, 1);
      // a tap also unsettles the others on screen, a little
      lives.forEach((b) => { if (b.mode === "rest" && onScreen(b.pos) && R() < 0.35) disturb(b, p, 0.5); });
    };
    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      if (e.pointerType === "touch") { if (e.pressure > 0 || e.buttons) near(local(e.clientX, e.clientY), 170, 0.9); return; }
      near(local(e.clientX, e.clientY), 100, 0.6);
    };
    const onTouch = (e: TouchEvent) => {
      if (!visible || !e.touches[0]) return;
      near(local(e.touches[0].clientX, e.touches[0].clientY), 220, 0.9);
    };
    const onScroll = () => {
      const dy = window.scrollY - lastY; lastY = window.scrollY;
      if (!visible) return;
      scrollAcc += Math.abs(dy);
      if (scrollAcc < 30) return;
      scrollAcc = 0;
      // a scroll shakes the page: most of those resting on screen take off
      lives.forEach((b) => { if (b.mode === "rest" && onScreen(b.pos) && R() < 0.75) disturb(b, null, 0.45); });
    };
    const onResize = () => {
      const sx = root.clientWidth / W, sy = root.clientHeight / H;
      W = root.clientWidth; H = root.clientHeight;
      lives.forEach((b) => { b.pos = inside({ x: b.pos.x * sx, y: b.pos.y * sy }); b.route = b.route.map((p) => ({ ...inside(p), up: p.up })); });
    };
    // the envelope's butterflies flying on into this section: carry on from exactly where they are on screen
    const onArrive = (e: Event) => {
      const pts = (e as CustomEvent<Pt[]>).detail ?? [];
      lives.forEach((b, i) => {
        const p = pts[i];
        if (!p) return;
        b.pos = local(p.x, p.y); b.mode = "rest"; b.w = 50;
        setTimeout(() => takeOff(b, undefined, 0.45), 30 + i * 110);
      });
      visible = true; start();
    };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); });

    // from here on the positions are set in pixels by the loop
    els.current.forEach((el, i) => {
      if (!el) return;
      const b = lives[i];
      el.style.left = "0"; el.style.top = "0";
      el.style.transform = `translate3d(${b.pos.x}px, ${b.pos.y}px, 0) rotate(${b.ang}deg)`;
    });
    io.observe(root);
    if (arrive) window.addEventListener("wedding:butterflies", onArrive);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect(); cancelAnimationFrame(raf);
      window.removeEventListener("wedding:butterflies", onArrive);
      window.removeEventListener("pointerdown", onDown); window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchstart", onTouch); window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize);
    };
  }, [spotKey, arrive]);

  return (
    <div ref={box} className="bflies" aria-hidden>
      {spots.map(([x, y], i) => {
        const k = seed * 10 + i;
        const style = { left: `${x}%`, top: `${y}%`, "--s": `${(30 + rand(k, 1) * 10).toFixed(1)}px` } as CSSProperties;
        return (
          <span key={i} ref={(el) => { els.current[i] = el; }} className="bfly-free" data-mode="rest" style={style}>
            <Butterfly tone={rand(k, 8) > 0.55 ? "gold" : "sage"} />
          </span>
        );
      })}
    </div>
  );
}

/** Rising out of the envelope's pocket as the card is drawn up, each on its own curving path, to settle on the card's
 *  edges (x, y in envelope widths from the pocket mouth; the card's top edge is about y = -109). They stay there,
 *  wings slowly opening and closing, until the guest goes on; then they lift off and fly on into the hero
 *  (the hero's <Butterflies arrive /> take over from the same spots: see the "wedding:butterflies" event). */
const PERCH: [number, number, number][] = [
  [-22, -111, -12], [27, -110, 14], [-47, -78, -70], [48, -58, 74], [-46, -26, -82], [47, -8, 78],
];
const ENV_FLIGHT = PERCH.map(([ex, ey, r], i) => {
  const side = ex < 0 ? -1 : 1;
  return {
    tone: (i % 3 === 1 ? "gold" : "sage") as Tone,
    style: {
      "--x0": `${(-14 + rand(i, 22) * 28).toFixed(1)}cqw`,
      "--mx": `${(-side * (6 + rand(i, 21) * 16)).toFixed(1)}cqw`,
      "--my": `${(ey * 0.55 - 18 - rand(i, 23) * 20).toFixed(1)}cqw`,
      "--ex": `${ex}cqw`, "--ey": `${ey}cqw`, "--r": `${r}deg`, "--rm": `${(side * (20 + rand(i, 26) * 25)).toFixed(0)}deg`,
      "--s": `${(22 + rand(i, 25) * 9).toFixed(1)}px`,
      "--d": `${(0.1 + i * 0.22 + rand(i, 27) * 0.15).toFixed(2)}s`,
      "--t": `${(2.6 + rand(i, 28) * 1.2).toFixed(2)}s`,
      "--rest": `${(6 + rand(i, 2) * 4).toFixed(1)}s`, "--rd": `${(-rand(i, 3) * 6).toFixed(1)}s`,
    } as CSSProperties,
  };
});

export function EnvelopeButterflies({ leaving }: { leaving: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  // as the cover fades, tell the hero where each butterfly is, so its own butterflies fly on from those spots
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => {
      const pts = [...(box.current?.querySelectorAll<HTMLElement>(".ebfly") ?? [])].map((el) => {
        const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      window.dispatchEvent(new CustomEvent("wedding:butterflies", { detail: pts }));
      box.current?.classList.add("handed");
    }, 1050);
    return () => clearTimeout(t);
  }, [leaving]);
  return (
    <div ref={box} className="env-bflies" aria-hidden>
      {ENV_FLIGHT.map((b, i) => (
        <span key={i} className="ebfly" data-mode="fly" style={b.style}
          onAnimationEnd={(e) => { if (e.animationName === "ebflyOut") e.currentTarget.setAttribute("data-mode", "rest"); }}>
          <Butterfly tone={b.tone} />
        </span>
      ))}
    </div>
  );
}
