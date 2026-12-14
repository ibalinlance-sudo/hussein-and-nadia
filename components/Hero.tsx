"use client";
// The hero: a title page — the couple's names (their lettering artwork, else typeset large and light), the date in spaced capitals,
// a quiet countdown and the RSVP link, on the leaf backdrop with floral corners.
import { useEffect, useState } from "react";
import { useWedding, useHiddenSections } from "./WeddingProvider";
import { weddingDate, weekdayOf } from "@/lib/date";
import { Divider } from "./Icons";
import Corners from "./Corners";
import { Butterflies } from "./Butterflies";
import Monogram from "./Monogram";
import CoupleName from "./CoupleName";

function diff(target: Date) {
  const ms = Math.max(0, target.getTime() - Date.now());
  const s = Math.floor(ms / 1000);
  return { done: ms === 0, units: { Days: Math.floor(s / 86400), Hours: Math.floor((s % 86400) / 3600), Minutes: Math.floor((s % 3600) / 60), Seconds: s % 60 } };
}

export default function Hero() {
  const wedding = useWedding();
  const [t, setT] = useState<ReturnType<typeof diff> | null>(null);
  const [play, setPlay] = useState(false);
  const rsvpOn = !useHiddenSections().includes("rsvp");
  const { ceremony, reception } = wedding;

  useEffect(() => {
    const target = weddingDate(wedding);
    setT(diff(target));
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [wedding]);

  // the entrance starts as the cover dissolves ("wedding:reveal"), or at once when there is no cover (?view links)
  useEffect(() => {
    const check = () => !document.body.classList.contains("locked") && (setPlay(true), true);
    let mo: MutationObserver | undefined;
    const t0 = setTimeout(() => {
      if (check()) return;
      mo = new MutationObserver(() => { if (check()) mo?.disconnect(); });
      mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }, 50);
    const reveal = () => setPlay(true);
    window.addEventListener("wedding:reveal", reveal);
    return () => { clearTimeout(t0); mo?.disconnect(); window.removeEventListener("wedding:reveal", reveal); };
  }, []);

  const units = Object.entries(t?.units ?? { Days: 0, Hours: 0, Minutes: 0, Seconds: 0 });
  const venues = [ceremony.name, reception.name].map((v) => v.trim()).filter((v, i, a) => v && a.indexOf(v) === i);

  return (
    <section id="home" className="hero bg-leaf" data-play={play}>
      <Corners at={["tl", "br"]} size="lg" drift={0.04} />
      <Corners at={["tr", "bl"]} size="sm" drift={0.03} />
      <Butterflies seed={1} arrive spots={[[8, 30], [90, 22], [84, 70]]} />
      {/* the wreath monogram, very faint, behind the names */}
      <span className="hero-watermark" aria-hidden><Monogram /></span>

      <div className="hero-inner">
        <p className="label hero-eyebrow">We&rsquo;re getting married</p>
        {wedding.nameImage ? (
          // the couple's lettering already carries its own flourish, so no divider under it
          <h1 className="hero-names hero-names-art"><CoupleName className="hero-name-img"><></></CoupleName></h1>
        ) : (
          <>
            <h1 className="hero-names">
              <span className="hero-name">{wedding.groom}</span>
              <span className="hero-amp" aria-label="and">&amp;</span>
              <span className="hero-name">{wedding.bride}</span>
            </h1>
            <Divider className="hero-divider" />
          </>
        )}
        <p className="label hero-date">
          <span>{weekdayOf(wedding)}</span><i aria-hidden /><span>{wedding.dateLabel}</span>
          {ceremony.time && <><i aria-hidden /><span>{ceremony.time}</span></>}
        </p>
        {venues.length > 0 && <p className="hero-venue">{venues.join(" · ")}</p>}

        {t?.done ? (
          <p className="hero-today">Today, we say &ldquo;I do&rdquo;</p>
        ) : (
          <p className="hero-count-cap">Counting down to forever</p>
        )}
        {!t?.done && (
          <div className="countdown" role="timer" aria-label="Countdown to the wedding">
            {units.map(([label, n]) => (
              <div key={label} className="unit">
                <span className="num" suppressHydrationWarning>{t ? String(n).padStart(2, "0") : "--"}</span>
                <span className="lbl">{label}</span>
              </div>
            ))}
          </div>
        )}

        {rsvpOn && <a className="btn btn-solid hero-btn" href="#rsvp">Kindly RSVP</a>}
      </div>

      <a className="hero-scroll" href="#main-start" aria-label="Scroll down">
        <span className="hero-scroll-text">Scroll</span>
        <span className="hero-scroll-line"><i /></span>
      </a>
    </section>
  );
}
