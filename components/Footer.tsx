"use client";
import { useHiddenSections, useWedding } from "./WeddingProvider";
import Monogram from "./Monogram";
import { IconUp } from "./Icons";
import { menuSections } from "@/lib/sections";

const SHORT: Record<string, string> = { "Ceremony & Reception": "Details", "Save the Date": "Save the Date" };

export default function Footer() {
  const wedding = useWedding();
  const year = new Date(wedding.dateISO).getFullYear();
  const hidden = useHiddenSections();
  const links = menuSections(wedding.layout?.order, hidden).map((s) => [SHORT[s.menu] ?? s.menu, s.anchor]);
  return (
    <footer id="footer" className="footer">
      <div className="footer-main">
        <Monogram className="footer-mono" />
        <p className="footer-names">{wedding.groom} <em>&amp;</em> {wedding.bride}</p>
        <p className="footer-date"><span>{wedding.dateLabel}</span><i aria-hidden /><span>{wedding.ceremony.name}</span></p>
        {wedding.hashtag && <p className="footer-hash">{wedding.hashtag}</p>}

        <nav className="footer-links" aria-label="Sections">
          {links.map(([l, id]) => <a key={id} href={`#${id}`}>{l}</a>)}
        </nav>

        <button className="to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <IconUp /><span>Back to top</span>
        </button>
      </div>

      <div className="footer-bottom">
        <p className="footer-thanks">Thank you for being part of our story</p>
        <p className="footer-love">
          <span>{wedding.groom} &amp; {wedding.bride}</span>
          <i aria-hidden />
          <span>{year}</span>
        </p>
      </div>
    </footer>
  );
}
