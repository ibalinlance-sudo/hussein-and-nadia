"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { findInvite } from "@/lib/wedding";
import { weekdayOf } from "@/lib/date";
import { useHiddenSections, useWedding } from "./WeddingProvider";
import Monogram from "./Monogram";
import IntroScene, { type Stage } from "./IntroScene";
import { menuSections } from "@/lib/sections";
import { Butterfly } from "./Butterflies";

/** Butterflies that rise across the menu sheet as it opens: start (left %), drift and turn, size, delay. */
const MENU_FLIGHT: CSSProperties[] = [
  [12, 70, -18, 24, 0.25], [82, -90, 22, 20, 0.45], [30, 120, 14, 18, 0.7], [64, -60, -16, 26, 0.55], [90, -140, 28, 17, 0.9],
].map(([x, dx, r, s, d]) => ({ left: `${x}%`, "--dx": `${dx}px`, "--r": `${r}deg`, "--s": `${s}px`, animationDelay: `${d}s` }) as CSSProperties);

export default function Opening() {
  const wedding = useWedding();
  const weekday = weekdayOf(wedding);
  // menu follows the dashboard's section order and skips hidden sections
  const hidden = useHiddenSections();
  const sections: [string, string][] = [["Home", "home"], ...menuSections(wedding.layout?.order, hidden).map((s) => [s.menu, s.anchor] as [string, string])];
  const rsvpOn = !hidden.includes("rsvp");
  const [stage, setStage] = useState<Stage>("closed");
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [, setPlaying] = useState(false);
  const [guest, setGuest] = useState<string>();
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const inv = findInvite(wedding, q.get("to"));
    setGuest(inv ? inv.nickname.trim() || inv.name.trim().split(/\s+/)[0] : undefined);
    // the dashboard's "View" buttons (?view=1#section) and the Snap & Share upload QR (?upload=1):
    // skip the envelope and go straight to that section
    if (q.has("view") || q.has("upload")) {
      setStage("open");
      const id = q.has("upload") ? "snap-share" : decodeURIComponent(window.location.hash.slice(1));
      if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView(), 80); // after the page unlocks
    }
  }, []);

  useEffect(() => {
    document.body.classList.toggle("locked", stage !== "open" || menu);
  }, [stage, menu]);

  // while the envelope is up the screen stays put on phones: the page is pinned (html.intro-open) and drags are ignored
  // (iOS Safari still pans a page with overflow: hidden, so touchmove is cancelled too; taps are unaffected)
  useEffect(() => {
    if (stage === "open") return;
    const html = document.documentElement;
    html.classList.add("intro-open");
    const stop = (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); };
    document.addEventListener("touchmove", stop, { passive: false });
    return () => { html.classList.remove("intro-open"); document.removeEventListener("touchmove", stop); };
  }, [stage]);

  useEffect(() => {
    // the bar turns solid from the first bit of scrolling, so it never floats see-through over the page
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // the Save the Date video asks the song to pause while it plays
  useEffect(() => {
    const pause = () => { userPaused.current = true; audio.current?.pause(); };
    window.addEventListener("wedding:pause-music", pause);
    return () => window.removeEventListener("wedding:pause-music", pause);
  }, []);

  // the wedding playlist "holds" the song while one of its tracks plays and "releases" it when paused or stopped:
  // the song fades out, then fades back in where it left off (only if it was playing before the hold)
  useEffect(() => {
    let held = false, wasPlaying = false, fade: ReturnType<typeof setInterval> | undefined;
    const ramp = (a: HTMLAudioElement, to: number, done?: () => void) => {
      clearInterval(fade);
      fade = setInterval(() => {
        const v = a.volume + (to > a.volume ? 0.05 : -0.05);
        if ((to > a.volume && v >= to) || (to <= a.volume && v <= to)) { a.volume = Math.max(0, Math.min(1, to)); clearInterval(fade); done?.(); }
        else a.volume = Math.max(0, Math.min(1, v));
      }, 40);
    };
    const hold = () => {
      const a = audio.current;
      if (!a || held) return;
      held = true;
      wasPlaying = !a.paused;
      if (wasPlaying) ramp(a, 0, () => a.pause());
    };
    const release = () => {
      const a = audio.current;
      if (!a || !held) return;
      held = false;
      if (!wasPlaying || userPaused.current) return;
      a.volume = 0;
      a.play().then(() => ramp(a, 0.7)).catch(() => { a.volume = 0.7; });
    };
    window.addEventListener("wedding:music-hold", hold);
    window.addEventListener("wedding:music-release", release);
    return () => { clearInterval(fade); window.removeEventListener("wedding:music-hold", hold); window.removeEventListener("wedding:music-release", release); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, next: Stage) => timers.current.push(setTimeout(() => setStage(next), ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // "Open Invitation": the song starts (browsers only allow sound after a tap), the seal lifts and the flap folds
  // back, then the long card is drawn out and waits for the guest (timings match app/styles/envelope.css)
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const open = () => {
    if (stage !== "closed") return;
    window.scrollTo({ top: 0 });
    startMusic();
    if (calm()) return setStage("ready");
    setStage("opening");
    later(1000, "rising");
    later(2700, "ready");
  };

  // "View Invitation" (or a tap on the card): the card's words fade, the envelope sinks away, the blank card
  // dissolves, and the hero begins its entrance underneath as the backdrop fades
  const proceed = () => {
    if (stage !== "ready") return;
    setStage("leaving");
    const still = calm();
    timers.current.push(setTimeout(() => window.dispatchEvent(new Event("wedding:reveal")), still ? 0 : 1250));
    later(still ? 250 : 1900, "open");
  };

  // The cover button starts the song. If that is blocked,
  // the next tap or key press anywhere starts it. It then loops for as long as the page is open.
  const userPaused = useRef(false);
  const startMusic = () => {
    const a = audio.current;
    if (!a || userPaused.current) return;
    a.volume = 0.7;
    a.play().then(() => setPlaying(true)).catch(() => {
      const retry = () => { if (!userPaused.current) a.play().then(() => setPlaying(true)).catch(() => {}); };
      window.addEventListener("pointerdown", retry, { once: true });
      window.addEventListener("keydown", retry, { once: true });
    });
  };


  return (
    <>
      {/* ── Cover ── */}
      {stage !== "open" && <IntroScene stage={stage} guest={guest} onOpen={open} onContinue={proceed} />}

      {/* ── Nav ── */}
      <header className={`nav ${solid ? "solid" : ""} ${menu ? "menu-open" : ""}`}>
        <a href="#home" className="brand" onClick={() => setMenu(false)}><Monogram /></a>
        <div className="nav-right">
          {rsvpOn && <a href="#rsvp" className="nav-rsvp" onClick={() => setMenu(false)}>RSVP</a>}
          <button className={`burger ${menu ? "open" : ""}`} onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            <span /><span /><span />
            <svg className="burger-ring" viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="20" r="18.5" /></svg>
          </button>
        </div>
        {/* how far down the page you are: a thin gold line along the bottom of the bar */}
        <span className="nav-progress" aria-hidden />
      </header>

      <nav className={`menu ${menu ? "open" : ""}`} aria-hidden={!menu}>
        {/* the sheet's flourishes: butterflies rising, a few gold motes */}
        <div className="menu-flora" aria-hidden>
          {MENU_FLIGHT.map((style, i) => (
            <span key={i} className="mfly" data-mode="fly" style={style}><Butterfly tone={i % 2 ? "gold" : "sage"} /></span>
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} className="mmote" style={{ left: `${(6 + ((i * 37) % 88)).toFixed(0)}%`, animationDelay: `${(0.2 + (i % 7) * 0.22).toFixed(2)}s`, "--mh": `${40 + ((i * 53) % 45)}vh` } as CSSProperties} />
          ))}
        </div>
        <div className="menu-panel">
          <p className="menu-eyebrow">The Wedding of {wedding.groom} &amp; {wedding.bride}</p>
          <ol>
            {sections.map(([label, id], i) => (
              <li key={id} style={{ transitionDelay: menu ? `${0.15 + i * 0.05}s` : "0s" }}>
                <a href={`#${id}`} onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1}>
                  <span className="mn-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mn-label">{label}</span>
                </a>
              </li>
            ))}
          </ol>
          <div className="menu-foot">
            <Monogram />
            <span>{weekday}, {wedding.dateLabel}{wedding.ceremony.time ? ` · ${wedding.ceremony.time}` : ""}</span>
            <span>{wedding.ceremony.name}</span>
          </div>
        </div>
      </nav>

      {/* ── Background music (only if configured) ── */}
      {wedding.music && (
        <>
          {/* no on-screen control: the song plays and loops in the background */}
          <audio ref={audio} src={wedding.music} loop preload="metadata" playsInline onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
        </>
      )}
    </>
  );
}
