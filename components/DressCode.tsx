"use client";
import { useState } from "react";
import { useWedding } from "./WeddingProvider";
import { IconChevron, Divider } from "./Icons";
import Corners from "./Corners";
import { Butterflies } from "./Butterflies";
import Bubbles from "./Bubbles";

// Bold every "Semi formal / Formal" (any case/spacing) so the attire stands out.
function highlightAttire(text: string) {
  return text.split(/(semi[\s-]?formal\s*\/\s*formal)/gi).map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="attire-hl">{part}</strong> : part
  );
}

export default function DressCode() {
  const wedding = useWedding();
  const [open, setOpen] = useState<number | null>(null); // every group starts closed; tap one to open it
  const dc = wedding.dressCode;
  const groups = dc.showGroups === false ? [] : dc.groups.filter((g) => !g.hidden);
  const showMotif = dc.showMotif !== false && wedding.motif.length > 0;

  return (
    <section id="dress-code" className="section dress bg-mist">
      <Bubbles seed={3} />
      <Corners at={["br"]} size="md" />
      <Butterflies seed={5} spots={[[8, 20], [88, 58]]} />
      <div className="container">
        <header className="sec-head reveal">
          <p className="label">Dress Code</p>
          <h2 className="title">What to <em>Wear</em></h2>
          <Divider />
          {dc.subtitle && <p className="dress-sub">{dc.subtitle}</p>}
        </header>
        {dc.showGuide !== false && dc.guideImage && (
          <figure className="dress-guide reveal reveal-zoom d1">
            <span className="dress-arch" aria-hidden />
            <img src={dc.guideImage} alt="Guest attire guide: a sage green suit for gentlemen and a champagne gown for ladies" width={946} height={1000} loading="lazy" decoding="async" />
          </figure>
        )}
        <div className="narrow">
          {dc.kind && <p className="dress-kind reveal">{dc.kind}</p>}
          {showMotif && (
            <div className="motif reveal d1">
              {wedding.motif.map((c, i) => (
                <div key={c.hex + c.name} className="motif-item" style={{ ["--i" as string]: i }}>
                  <span className="motif-dot" style={{ background: c.hex }} />
                  <span className="motif-name">{c.name}</span>
                </div>
              ))}
            </div>
          )}
          {dc.intro && <p className="dress-note reveal d1">{highlightAttire(dc.intro)}</p>}
          {groups.length > 0 && (
            <div className="acc reveal d1">
              {groups.map((g, i) => {
                const isOpen = open === i;
                return (
                  <div key={g.title + i} className={`acc-item ${isOpen ? "open" : ""}`}>
                    <button className="acc-btn" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                      <span className="acc-title">{g.title}</span>
                      <span className="acc-icon" aria-hidden><IconChevron /></span>
                    </button>
                    <div className="acc-panel" role="region" aria-hidden={!isOpen}>
                      <div>
                        <div className="acc-content">
                          {g.image && (
                            <img className="acc-img" src={g.image} alt={`${g.title} attire`} loading="lazy" decoding="async" />
                          )}
                          {(g.gentlemen || g.ladies) && (
                            <div className="attire">
                              {g.gentlemen && <div className="attire-col"><h4>Gentlemen</h4><p>{highlightAttire(g.gentlemen)}</p></div>}
                              {g.gentlemen && g.ladies && <span className="attire-sep" aria-hidden />}
                              {g.ladies && <div className="attire-col"><h4>Ladies</h4><p>{highlightAttire(g.ladies)}</p></div>}
                            </div>
                          )}
                          {g.colors.length > 0 && (
                            <div className="swatches">
                              <small>Palette</small>
                              <span className="swatch-row">
                                {g.colors.map((c, k) => <span key={c + k} className="swatch" style={{ background: c }} title={c} />)}
                              </span>
                            </div>
                          )}
                          {g.note && <p className="acc-note">{g.note}</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
