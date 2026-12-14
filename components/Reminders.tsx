"use client";
import { useRef, useState } from "react";
import { defaultWedding } from "@/lib/wedding";
import { useWedding } from "./WeddingProvider";
import { Divider } from "./Icons";
import Corners from "./Corners";
import Bubbles from "./Bubbles";

/** "FAQs": a title, then the questions as hairline rows that open to show their answer. */
export default function Reminders() {
  const wedding = useWedding();
  const r = { ...defaultWedding.reminders, ...wedding.reminders };
  const items = (r.items ?? []).filter((it) => it.title || it.text);
  // the question whose answer is showing (-1 = all closed); the first one starts open
  const [open, setOpen] = useState(0);
  const rows = useRef<(HTMLElement | null)[]>([]);
  // open one question (closing the one that was open); once it has slid open, make sure the whole answer is in view
  const toggle = (i: number) => {
    const opening = open !== i;
    setOpen(opening ? i : -1);
    if (!opening) return;
    setTimeout(() => {
      const el = rows.current[i];
      if (!el) return;
      const b = el.getBoundingClientRect(), top = 84, room = window.innerHeight - 16;
      const by = b.top < top ? b.top - top : b.bottom > room ? Math.min(b.bottom - room, b.top - top) : 0;
      if (by) window.scrollBy({ top: by, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }, 420);
  };
  if (!items.length) return null;

  return (
    <section id="reminders" className="section reminders bg-champagne">
      <Bubbles seed={4} />
      <div className="narrow sage-card">
        <Corners at={["tr", "bl"]} size="sm" drift={0} />
        <header className="sec-head reveal">
          <p className="label">Good to know</p>
          <h2 className="title">{r.title || "Gentle Reminders"}</h2>
          <Divider />
          {r.intro && <p className="lead">{r.intro}</p>}
        </header>
        <div className="faq">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              // the open state is a data attribute, never part of className: React rewriting className would wipe the
              // "in" class the scroll reveal adds, and the row would fade back out (RevealObserver only adds it once)
              <article key={i} ref={(el) => { rows.current[i] = el; }} className={`faq-item reveal d${Math.min(i, 3) + 1}`} data-open={isOpen || undefined}>
                <h3 className="faq-h">
                  <button type="button" className="faq-q" id={`faq-q-${i}`} aria-expanded={isOpen} aria-controls={`faq-a-${i}`} onClick={() => toggle(i)}>
                    <span className="faq-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                    <span className="faq-title">{it.title || "More information"}</span>
                    <span className="faq-icon" aria-hidden />
                  </button>
                </h3>
                <div className="faq-a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                  <div className="faq-a-in">{it.text && <p>{it.text}</p>}</div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
