"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import qrcode from "qrcode-generator";
import { useWedding } from "./WeddingProvider";
import Timeline from "./Timeline";
import { Divider } from "./Icons";
import Corners from "./Corners";
import Bubbles from "./Bubbles";

const SLIDE_MS = 5000;

/** Crisp SVG QR code (one path, in the text colour on white). */
export function QR({ value, label }: { value: string; label: string }) {
  const { d, size } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const n = qr.getModuleCount();
    let path = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    return { d: path, size: n };
  }, [value]);
  return (
    <svg className="venue-qr" viewBox={`-2 -2 ${size + 4} ${size + 4}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect x="-2" y="-2" width={size + 4} height={size + 4} fill="#fff" />
      <path d={d} fill="currentColor" />
    </svg>
  );
}

/** Photo slideshow: soft crossfade with a slow zoom, every 5 seconds; dots underneath to pick a photo. */
export function VenueSlides({ images, alt, delay }: { images: string[]; alt: string; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [[idx, prev], setPair] = useState<[number, number | null]>([0, null]);
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0); // restarts the timer after a dot is tapped
  const n = images.length;
  const next = () => setPair(([i]) => [(i + 1) % n, i]);
  const go = (k: number) => { setPair(([i]) => (k === i ? [i, null] : [k, i])); setTick((t) => t + 1); };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id: ReturnType<typeof setInterval>;
    const t = setTimeout(() => { next(); id = setInterval(next, SLIDE_MS); }, delay);
    return () => { clearTimeout(t); clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, n, delay, tick]);

  return (
    <>
      <div ref={ref} className="venue-photo" onClick={() => n > 1 && go((idx + 1) % n)}>
        {images.map((src, i) => (
          // Resized, modern-format copies (the originals are large PNGs) fetched up front, so every
          // slide is already in memory when the crossfade reaches it. Uploaded/remote photos pass through untouched.
          <Image key={src + i} src={src} alt={i === 0 ? alt : ""} fill sizes="(min-width: 900px) 560px, 100vw" quality={80}
            loading="eager" fetchPriority={i === 0 ? "auto" : "low"} unoptimized={!src.startsWith("/")}
            className={i === idx ? "on" : i === prev ? "prev" : ""} />
        ))}
      </div>
      {n > 1 && (
        <div className="venue-dots" role="tablist" aria-label={`Photos of ${alt}`}>
          {images.map((_, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === idx} aria-label={`Photo ${i + 1} of ${n}`}
              className={i === idx ? "on" : ""} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </>
  );
}

type VenueInfo = ReturnType<typeof useWedding>["reception"] & { credit?: string; creditUrl?: string };

/** One venue as a paper card: its photos (when added in the dashboard) in a framed slideshow beside the words,
 *  its role in small capitals, the name, time and address, and the way there — a directions button and a QR code. */
function Venue({ v, i }: { v: VenueInfo; i: number }) {
  const images = (v.images ?? []).filter(Boolean);
  return (
    <article className={`venue ${images.length ? "has-media" : "no-media"} ${i % 2 ? "flip" : ""} reveal ${i % 2 ? "reveal-right" : "reveal-left"}`}>
      {images.length > 0 && (
        <div className="venue-frame">
          <Corners at={[i % 2 ? "tr" : "tl"]} size="sm" drift={0.02} />
          <div className="venue-media">
            <VenueSlides images={images} alt={v.name} delay={SLIDE_MS} />
            {v.credit && <a className="spot-credit" href={v.creditUrl || undefined} target="_blank" rel="noopener noreferrer">Photo: {v.credit}</a>}
          </div>
        </div>
      )}
      <div className="venue-body">
        <p className="label venue-label">{v.label}</p>
        <h3 className="venue-name">{v.name}</h3>
        <Divider className="venue-divider" />
        {v.time && <p className="venue-time">{v.time}</p>}
        {v.address && (
          <p className="venue-addr">
            <svg viewBox="0 0 24 24" aria-hidden><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.4" /></svg>
            {v.address}
          </p>
        )}
        {v.mapUrl && (
          <div className="venue-way">
            <a className="btn btn-sm venue-go" href={v.mapUrl} target="_blank" rel="noopener noreferrer">
              Get directions <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
            <div className="venue-scan">
              <QR value={v.mapUrl} label={`Map to ${v.name}`} />
              <span>Scan for the map</span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function Venues() {
  const wedding = useWedding();
  const { ceremony, reception } = wedding;
  // same place for both: one card, "Ceremony & Reception", with the photos of both (no repeats)
  const same = !!ceremony.name.trim() && ceremony.name.trim() === reception.name.trim();
  const venues: VenueInfo[] = (same
    ? [{ ...ceremony, label: `${ceremony.label} & ${reception.label}`, images: [...new Set([...(ceremony.images ?? []), ...(reception.images ?? [])])] }]
    : [ceremony, reception]).filter((v) => v.name.trim());

  return (
    <>
    <section id="details" className="section bg-ivory">
      <Bubbles seed={2} />
      <div className="container">
        <header className="sec-head reveal">
          <p className="label">The Wedding Day</p>
          <h2 className="title">Ceremony <em>&amp;</em> Reception</h2>
          <Divider />
        </header>

        <div className="venues">
          {venues.map((v, i) => <Venue key={v.label} v={v} i={i} />)}
        </div>

      </div>
    </section>

    {/* the order of the day, on its own band of sage leaves */}
    {wedding.schedule.length > 0 && (
      <section id="order-of-the-day" className="section schedule-sec bg-sage">
        <div className="sage-card schedule reveal reveal-zoom">
          <Corners at={["tr", "bl"]} size="sm" drift={0} />
          <header className="sec-head">
            <p className="label">Our Celebration</p>
            <h2 className="title">Order of the <em>Day</em></h2>
            <Divider />
          </header>
          <Timeline items={wedding.schedule} />
        </div>
      </section>
    )}
    </>
  );
}
