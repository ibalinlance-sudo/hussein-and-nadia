"use client";
// The first thing guests see: a plain ivory envelope sealed with the couple's initials.
// Tapping the seal (or the button) breaks the seal in a burst of light, lifts the flap and draws the long card out; it waits there for the guest
// to tap "View Invitation" (or the card), then the envelope sinks away and the card dissolves into the hero.
// closed → opening (seal cracks and falls away in a burst of light, flap folds back) → rising (card drawn out) → ready (waiting for the guest)
// → leaving (envelope sinks, scene fades) → open (removed)
// Styles: app/styles/envelope.css · timings: open() / proceed() in Opening.tsx
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useWedding } from "./WeddingProvider";
import { weekdayOf } from "@/lib/date";
import { defaultWedding } from "@/lib/wedding";
import Monogram from "./Monogram";
import CoupleName from "./CoupleName";
import Corners from "./Corners";
import { EnvelopeButterflies } from "./Butterflies";
import { Divider } from "./Icons";

export type Stage = "closed" | "opening" | "rising" | "ready" | "leaving" | "open";

// the envelope's paper, drawn in a 600 × 400 box (stretched to the envelope's size)
const LEFT = "M0 0 L292 214 Q300 222 292 230 L0 400 Z";
const RIGHT = "M600 0 L308 214 Q300 222 308 230 L600 400 Z";
const BOTTOM = "M0 400 L282 222 Q300 210 318 222 L600 400 Z";
const FLAP = "M0 0 H600 L318 238 Q300 252 282 238 Z";

// Deterministic "random" (same on the server and in the browser, so the first render always matches)
const rand = (i: number, n: number) => { const x = Math.sin(i * 91.37 + n * 12.9) * 43758.5453; return x - Math.floor(x); };
// motes of light drifting up behind the envelope the whole time
const MOTES = Array.from({ length: 30 }, (_, i) => ({
  "--x": `${(rand(i, 1) * 100).toFixed(1)}%`, "--s": `${(4 + rand(i, 2) * 7).toFixed(1)}px`,
  "--d": `${(11 + rand(i, 3) * 12).toFixed(1)}s`, "--delay": `${(-rand(i, 4) * 22).toFixed(1)}s`,
  "--dx": `${Math.round((rand(i, 5) - 0.5) * 140)}px`, "--o": (0.45 + rand(i, 6) * 0.5).toFixed(2),
}) as CSSProperties);
// the burst of sparkles when the seal breaks: glowing dots and a few four-point stars, thrown out in a ring
const SPARKS = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * Math.PI * 2 + rand(i, 7) * 0.35, r = 14 + rand(i, 8) * 22; // distance in % of the envelope's width
  return {
    star: i % 4 === 0,
    style: { "--dx": `${(Math.cos(a) * r).toFixed(1)}cqw`, "--dy": `${(Math.sin(a) * r * 0.85 - 4).toFixed(1)}cqw`,
      "--s": `${(i % 4 === 0 ? 14 + rand(i, 9) * 10 : 5 + rand(i, 9) * 6).toFixed(1)}px`, "--delay": `${(rand(i, 10) * 0.18).toFixed(2)}s` } as CSSProperties,
  };
});

// glitter that keeps twinkling around the card once it is out (positions in % of the envelope's box)
const GLITTER = Array.from({ length: 16 }, (_, i) => ({
  star: i % 3 === 0,
  style: { "--x": `${(i % 2 ? 2 + rand(i, 11) * 12 : 86 + rand(i, 11) * 12).toFixed(1)}%`, "--y": `${(-136 + rand(i, 12) * 158).toFixed(1)}%`,
    "--s": `${(i % 3 === 0 ? 12 + rand(i, 13) * 8 : 4 + rand(i, 13) * 5).toFixed(1)}px`,
    "--d": `${(1.8 + rand(i, 14) * 2.2).toFixed(2)}s`, "--delay": `${(rand(i, 15) * 2.5).toFixed(2)}s` } as CSSProperties,
}));

type Props = { stage: Stage; guest?: string; onOpen: () => void; onContinue: () => void };

export default function IntroScene({ stage, guest, onOpen, onContinue }: Props) {
  const wedding = useWedding();
  const o = { ...defaultWedding.opening, ...wedding.opening };
  const { ceremony, reception } = wedding;
  // "12 days to go" (worked out in the browser, so the server render never disagrees)
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => { setDays(Math.ceil((new Date(wedding.dateISO).getTime() - Date.now()) / 86_400_000)); }, [wedding.dateISO]);
  const count = !o.countdown || days === null || days < 0 ? "" : days === 0 ? o.todayText : `${days} ${days === 1 ? "day" : "days"} ${o.countText}`;
  const closed = stage === "closed";
  const ready = stage === "ready";
  const date = `${weekdayOf(wedding)} · ${wedding.dateLabel}`;
  const showReception = o.showReception !== false && reception?.name && reception.name !== ceremony.name;

  // keyboard users land on the next step once the card is out
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (ready) next.current?.focus({ preventScroll: true }); }, [ready]);

  return (
    <div className={`cover is-${stage}`} role="dialog" aria-modal="true" aria-label={`Wedding invitation of ${wedding.groom} and ${wedding.bride}`}>
      <div className="cover-motes" aria-hidden>
        {MOTES.map((m, i) => <span key={i} className="mote" style={m} />)}
      </div>
      <div className="cover-scene">
        <header className="cover-head">
          {guest && <p className="cover-dear">Dear {guest},</p>}
          {o.eyebrow && <p className="label cover-eyebrow">{o.eyebrow}</p>}
          <CoupleName className="cover-name-img">
            <p className="cover-names">
              <span>{wedding.groom}</span>
              <em aria-label="and">&amp;</em>
              <span>{wedding.bride}</span>
            </p>
          </CoupleName>
        </header>

        <div className="env">
          {/* the inside of the envelope: a paper border around a liner of the couple's leaf paper */}
          <svg className="env-paper env-back" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden>
            <defs>
              <pattern id="env-liner" patternUnits="userSpaceOnUse" width="600" height="400">
                <image href="/images/details/background.webp" x="-40" y="-100" width="680" height="680" preserveAspectRatio="xMidYMid slice" />
              </pattern>
            </defs>
            <rect width="600" height="400" />
            <rect className="env-liner" x="20" y="18" width="560" height="382" fill="url(#env-liner)" />
          </svg>

          {/* the long card inside: drawn out of the pocket when the envelope opens; tapping it carries on */}
          <div className="env-card-wrap">
            <div className="env-card" aria-hidden={closed} onClick={ready ? onContinue : undefined}>
              <Corners at={["tl", "tr"]} size="sm" drift={0} />
              <div className="env-card-in">
                <Monogram className="env-card-mono" />
                {o.eyebrow && <p className="label env-card-eyebrow">{o.eyebrow}</p>}
                {(o.invited || o.to) && <p className="env-card-invited">{o.invited} {o.to}</p>}
                <CoupleName className="env-card-name-img">
                  <p className="env-card-names">
                    <span>{wedding.groom}</span>
                    <em>&amp;</em>
                    <span>{wedding.bride}</span>
                  </p>
                </CoupleName>
                {!wedding.nameImage && <Divider className="env-card-divider" />}
                <p className="label env-card-date">{date}{o.showTime && ceremony.time ? ` · ${ceremony.time}` : ""}</p>
                {o.showVenue && ceremony.name && <p className="env-card-venue">{ceremony.name}</p>}
                {showReception && <p className="env-card-reception">Reception · {reception.name}</p>}
                {o.cardNote && <p className="env-card-note">{o.cardNote}</p>}
                {o.cardClosing && <p className="env-card-closing">{o.cardClosing}</p>}
                {o.showHashtag !== false && wedding.hashtag && <p className="label env-card-tag">{wedding.hashtag}</p>}
              </div>
            </div>
          </div>

          <svg className="env-paper env-front" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden>
            <path className="env-side" d={LEFT} />
            <path className="env-side" d={RIGHT} />
            <path className="env-bottom" d={BOTTOM} />
          </svg>

          {/* the flap: outside face while closed, the inside face once it folds back */}
          <div className="env-flap" aria-hidden>
            <svg className="env-paper env-flap-out" viewBox="0 0 600 252" preserveAspectRatio="none"><path d={FLAP} /></svg>
            <svg className="env-paper env-flap-in" viewBox="0 0 600 252" preserveAspectRatio="none">
              <defs>
                <pattern id="env-liner-flap" patternUnits="userSpaceOnUse" width="600" height="252">
                  <image href="/images/details/background.webp" x="-40" y="-40" width="680" height="680" preserveAspectRatio="xMidYMid slice" />
                </pattern>
              </defs>
              <path d={FLAP} />
              <path className="env-liner" d={FLAP} fill="url(#env-liner-flap)" transform="translate(300 0) scale(0.88) translate(-300 0)" />
            </svg>
          </div>

          {/* the wax seal: the couple's seal artwork (opening.seal) cracks in two when tapped and the halves fall away;
              without artwork, a plain drawn seal */}
          <button type="button" className={`env-seal ${o.seal ? "has-art" : ""}`} onClick={onOpen} disabled={!closed} aria-label="Open the invitation">
            {o.seal ? (
              <>
                <img className="env-seal-half env-seal-l" src={o.seal} alt="" fetchPriority="high" />
                <img className="env-seal-half env-seal-r" src={o.seal} alt="" fetchPriority="high" />
              </>
            ) : <Monogram className="env-seal-mono" />}
          </button>

          {/* light released when the seal breaks */}
          <div className="env-burst" aria-hidden>
            <span className="env-flash" />
            {SPARKS.map((sp, i) => <span key={i} className={`spark ${sp.star ? "spark-star" : ""}`} style={sp.style} />)}
          </div>
          <EnvelopeButterflies leaving={stage === "leaving"} />
          <div className="env-glitter" aria-hidden>
            {GLITTER.map((g, i) => <span key={i} className={`glint ${g.star ? "spark-star" : ""}`} style={g.style} />)}
          </div>

          {/* once the card is out: the guest decides when to go in */}
          <div className="env-next" aria-hidden={!ready}>
            <button ref={next} type="button" className="btn btn-solid env-next-btn" onClick={onContinue} disabled={!ready} tabIndex={ready ? 0 : -1}>
              View Invitation
            </button>
          </div>
        </div>

        <footer className="cover-foot">
          <p className="label cover-date">{date}</p>
          <button type="button" className="btn btn-solid cover-btn" onClick={onOpen} disabled={!closed}>{o.button || "Open Invitation"}</button>
          <p className="cover-count" suppressHydrationWarning>{count || o.hint}</p>
        </footer>
      </div>
    </div>
  );
}
