"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useHiddenSections, useWedding } from "./WeddingProvider";
import { openRsvp } from "./Rsvp";
import { Divider } from "./Icons";

type Wish = { id: string; name: string; message: string };

const SWIPE_PX = 70;  // drag distance that counts as a swipe
const FLY_MS = 480;   // outgoing card flying off the stack
// Time on screen: 7 s minimum, plus reading time (~3.5 words/s), capped at 16 s.
const durationFor = (m: string) => Math.min(16000, Math.max(7000, 2000 + m.split(/\s+/).length * 290));

const initials = (name: string) => name.replace(/[^A-Za-z\s]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "♡";
const excerpt = (m: string, n = 90) => (m.length > n ? m.slice(0, m.lastIndexOf(" ", n) > 30 ? m.lastIndexOf(" ", n) : n) + "…" : m);

/** A compact, swipeable stack of wishes: one note at a time, set like a card. */
export default function Wishes() {
  const wedding = useWedding();
  const rsvpOn = !useHiddenSections().includes("rsvp");
  const [wishes, setWishes] = useState<Wish[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dx, setDx] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  // the card that was on top, flying away while the next one is already in place underneath it
  const [ghost, setGhost] = useState<{ wish: Wish; side: "left" | "right"; dx: number; k: number } | null>(null);
  const [nudged, setNudged] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ x: number; id: number } | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/wishes", { cache: "no-store" });
      const data = await res.json();
      setWishes(Array.isArray(data.wishes) ? data.wishes : []);
    } catch { setWishes([]); }
  }, []);

  useEffect(() => {
    load();
    const onRefresh = () => setTimeout(load, 800);
    window.addEventListener("wishes-refresh", onRefresh);
    return () => window.removeEventListener("wishes-refresh", onRefresh);
  }, [load]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const n = wishes?.length ?? 0;
  const current = n ? wishes![idx % n] : null;
  const dur = current ? durationFor(current.message) : 8000;

  // next: the top card flies off and the one beneath slides up (no remount, so its text is already there).
  // previous: the earlier card slides back in on top from the left.
  const go = useCallback((d: number, from = 0) => {
    if (n < 2 || !wishes) return;
    // the current letter flies off the way it was swiped (or the way the arrow points)
    if (d > 0 || from) setGhost((g) => ({ wish: wishes[idx % n], side: from > 0 || (!from && d < 0) ? "right" : "left", dx: from, k: (g?.k ?? 0) + 1 }));
    setDir(d > 0 ? 1 : -1);
    setDx(0);
    setIdx((i) => (((i + d) % n) + n) % n);
  }, [n, wishes, idx]);

  useEffect(() => {
    if (!ghost) return;
    const t = setTimeout(() => setGhost(null), FLY_MS);
    return () => clearTimeout(t);
  }, [ghost]);

  // the first time the letters come into view, the top one sways left and right once: "you can swipe me"
  useEffect(() => {
    if (!visible || nudged || n < 2) return;
    const t = setTimeout(() => setNudged(true), 600);
    return () => clearTimeout(t);
  }, [visible, nudged, n]);

  // auto-advance while on screen and not being touched
  useEffect(() => {
    if (!visible || paused || n < 2) return;
    const t = setTimeout(() => go(1), dur);
    return () => clearTimeout(t);
  }, [visible, paused, n, idx, dur, go]);

  // hidden until there is at least one wish (and when switched off in the dashboard)
  if (wedding.rsvp.showWishes === false || !n || !current) return <section id="wishes" ref={ref} hidden />;

  const stack = Array.from({ length: Math.min(3, n) }, (_, k) => wishes![(idx + k) % n]);

  const onDown = (e: React.PointerEvent) => {
    if (n < 2) return;
    drag.current = { x: e.clientX, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setPaused(true);
  };
  const onMove = (e: React.PointerEvent) => { if (drag.current?.id === e.pointerId) setDx(e.clientX - drag.current.x); };
  const onUp = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setPaused(false);
    // swipe left for the next letter, right for the previous one; a tap moves on
    if (dx <= -SWIPE_PX || Math.abs(dx) < 6) go(1, dx);
    else if (dx >= SWIPE_PX) go(-1, dx);
    else setDx(0);
  };

  const dear = `${wedding.groom} & ${wedding.bride}`;
  return (
    <section id="wishes" ref={ref} className={`section wishes bg-sage ${visible ? "is-visible" : ""}`}>
      <div className="wishes-inner">
        <header className="wishes-head">
          <p className="label">Love Notes</p>
          <h2 className="title">Wishes for {wedding.groom} <em>&amp;</em> {wedding.bride}</h2>
          <Divider />
          <p className="wishes-count">{n} {n === 1 ? "wish" : "wishes"} and counting</p>
        </header>

        <div className={`ws-stack ${nudged ? "is-nudged" : ""} ${dx ? "is-dragging" : ""}`} tabIndex={0}
          style={{ ["--drag" as string]: Math.min(1, Math.abs(dx) / 140).toFixed(3) }} role="group" aria-roledescription="carousel" aria-label="Wishes"
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {stack.map((w, k) => (
            <figure key={w.id} aria-hidden={k > 0} aria-live={k === 0 ? "polite" : undefined}
              className={`ws-card ws-d${k} ${k === 0 && dir < 0 ? "from-left" : ""} ${k === 0 && dx ? "is-drag" : ""}`}
              style={k === 0 && dx ? { transform: `translateX(${dx}px) rotate(${dx / 18}deg)` } : undefined}
              {...(k === 0 ? { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp } : {})}>
              {k === 0 && n > 1 && visible && (
                <span className="ws-bar" aria-hidden><i key={idx} className={paused ? "is-paused" : ""} style={{ animationDuration: `${dur}ms` }} /></span>
              )}
              <CardBody w={w} to={dear} />
            </figure>
          ))}
          {n > 1 && (
            <>
              <button type="button" className="ws-edge ws-edge-l" onClick={() => go(-1)} aria-label="Previous wish">
                <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <button type="button" className="ws-edge ws-edge-r" onClick={() => go(1)} aria-label="Next wish">
                <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
              </button>
            </>
          )}
          {ghost && (
            <figure key={`ghost-${ghost.k}`} aria-hidden className={`ws-card ws-ghost fly-${ghost.side}`}
              style={{ ["--dx" as string]: `${ghost.dx}px`, ["--rot" as string]: `${ghost.dx / 18}deg` }}>
              <CardBody w={ghost.wish} to={dear} />
            </figure>
          )}
        </div>

        <div className="wish-nav">
          {rsvpOn && <button type="button" className="btn btn-sm wishes-cta" onClick={openRsvp}>Leave a wish</button>}
        </div>
        {n > 1 && (
          <div className="wish-tip">
            <span className="ws-dots" aria-hidden>
              {Array.from({ length: Math.min(n, 9) }, (_, k) => <i key={k} className={k === (idx % n) % 9 ? "on" : ""} />)}
            </span>
            <span className="ws-swipe"><span aria-hidden>←</span> Swipe to read more · {(idx % n) + 1} of {n} <span aria-hidden>→</span></span>
          </div>
        )}
      </div>
    </section>
  );
}

// Start size by length, then step down until the message fits the card's fixed text area.
const startPx = (m: string) => (m.length <= 70 ? 24 : m.length <= 140 ? 21 : m.length <= 240 ? 19 : 17);
const MIN_PX = 13;

function FitText({ text }: { text: string }) {
  const ref = useRef<HTMLQuoteElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let px = startPx(text);
      el.classList.remove("is-scroll");
      el.style.fontSize = `${px}px`;
      while (el.scrollHeight > el.clientHeight + 1 && px > MIN_PX) { px -= 0.5; el.style.fontSize = `${px}px`; }
      // a very long wish at the smallest size scrolls inside the card instead of stretching it
      el.classList.toggle("is-scroll", el.scrollHeight > el.clientHeight + 1);
    };
    fit();
    let w = el.clientWidth;
    const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; fit(); } });
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [text]);
  return <blockquote ref={ref} className="ws-text">{text}</blockquote>;
}

/** One wish, as a short letter: a greeting, the guest's words, and their name signed under "With love",
 *  beside a small champagne seal with their initials. */
function CardBody({ w, to }: { w: Wish; to: string }) {
  return (
    <>
      <p className="ws-from">
        <svg className="ws-sprig" viewBox="0 0 60 16" aria-hidden>
          <path d="M2 8h56" /><path d="M30 8c-4-5-10-6-14-4 3 4 9 5 14 4ZM30 8c4-5 10-6 14-4-3 4-9 5-14 4ZM30 8c-3 3-7 5-11 5M30 8c3 3 7 5 11 5" />
        </svg>
        <span>A note from {w.name.trim().split(/\s+/)[0] || "a guest"}</span>
      </p>
      <p className="ws-dear">Dear {to},</p>
      <FitText text={w.message} />
      <figcaption className="ws-sign">
        <span className="ws-seal" aria-hidden>{initials(w.name)}</span>
        <span className="ws-sig"><span className="ws-love">With love,</span><span className="ws-name">{w.name}</span></span>
      </figcaption>
    </>
  );
}
