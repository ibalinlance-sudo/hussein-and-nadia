"use client";
// Love story: a timeline of chapters (when · title · text · optional photo), edited in the dashboard's Love Story tab.
// A fine line runs down the middle (down the left on phones) with a leaf at each chapter; the chapter cards sit on
// alternating sides and swing in from their own side each time they scroll into view. The line ends in the monogram.
// Styles: app/styles/decor.css ("Love story")
import { useEffect, useRef } from "react";
import Image from "next/image";
import { useWedding } from "./WeddingProvider";
import { photoSide } from "@/lib/wedding";
import Corners from "./Corners";
import { Butterflies } from "./Butterflies";
import Monogram from "./Monogram";
import { Divider } from "./Icons";

const Leaf = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="M12 21C12 14 15 7 21 3C21 11 18 17 12 21Z" />
    <path d="M12 21C12 15 8.5 9.5 3 7C3.5 14 7 19 12 21Z" />
    <path d="M12 21C13.5 15 16.5 9.5 20.5 4M12 21C11 16 8 11.5 4 8" fill="none" />
  </svg>
);

export default function LoveStory() {
  const { loveStory } = useWedding();
  const chapters = (loveStory?.chapters ?? []).filter((c) => c.title || c.text || c.image);
  const line = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = line.current;
    if (!ol) return;
    // watch the still outer slot (li), never the swinging card: the card starts pushed off the side and turned in 3D,
    // and some in-app browsers (Messenger, Instagram) measure that sliver as "not visible", so it never appeared
    const items = Array.from(ol.querySelectorAll<HTMLElement>(".story-slot"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("seen"));
      return;
    }
    // reveal when a card comes on screen; reset once it is fully off screen, so it plays again next time
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.intersectionRatio >= 0.12) e.target.classList.add("seen");
      else if (!e.isIntersecting) e.target.classList.remove("seen");
    }), { threshold: [0, 0.12] });

    // wait until the envelope intro is gone, so no card plays its reveal behind it
    let mo: MutationObserver | undefined;
    const start = () => items.forEach((el) => io.observe(el));
    if (document.body.classList.contains("locked")) {
      mo = new MutationObserver(() => {
        if (!document.body.classList.contains("locked")) { mo?.disconnect(); start(); }
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    } else start();
    return () => { io.disconnect(); mo?.disconnect(); };
  }, [chapters.length]);

  if (!chapters.length) return null;

  return (
    <section id="love-story" className="section story bg-leaf">
      <Corners at={["tr", "bl"]} size="lg" />
      <Butterflies seed={2} spots={[[6, 18], [92, 46], [5, 72]]} />
      <div className="container">
        <header className="sec-head reveal">
          <p className="label">{loveStory.eyebrow}</p>
          <h2 className="title">{loveStory.title}</h2>
          <Divider />
          {loveStory.intro && <blockquote className="story-quote">{loveStory.intro}</blockquote>}
        </header>

        <ol ref={line} className="story-line">
          {chapters.map((c, i) => (
            <li key={i} className={`story-slot ${i % 2 ? "side-right" : "side-left"}`}>
              <span className="story-node" aria-hidden><Leaf /></span>
              <div className={`story-card ${c.image ? "has-photo" : ""} ${photoSide(c, i) === "right" ? "flip" : ""}`}>
                {c.image && (
                  <figure className="story-photo">
                    {/* the whole photo at its own shape, never cropped; a resized copy for library photos */}
                    <Image src={c.image} alt={c.title} width={0} height={0} sizes="(max-width: 759px) 80vw, 380px" quality={78}
                      style={{ width: "100%", height: "auto" }}
                      loading="eager" fetchPriority="low" unoptimized={!c.image.startsWith("/")} />
                  </figure>
                )}
                <div className="story-text">
                  {c.when && <p className="story-when">{c.when}</p>}
                  {c.title && <h3 className="story-title">{c.title}</h3>}
                  {c.text && <p className="story-body">{c.text}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="story-end reveal" aria-hidden><Monogram /></div>
      </div>
    </section>
  );
}
