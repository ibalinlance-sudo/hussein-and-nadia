"use client";
import { useWedding } from "./WeddingProvider";
import Monogram from "./Monogram";
import { Divider } from "./Icons";
import { weekdayOf } from "@/lib/date";

/** The formal invitation, set like a printed card: the full names stacked, the message, the date and both venues. */
export default function Invitation() {
  const wedding = useWedding();
  const { ceremony, reception } = wedding;
  const same = ceremony.name.trim() === reception.name.trim();
  return (
    <section id="invitation" className="section invite bg-sage">
      <div className="invite-card reveal reveal-zoom">
        <Monogram className="invite-mono" />
        <p className="label">With grateful hearts</p>
        <p className="invite-names">
          <span>{wedding.groomFull || wedding.groom}</span>
          <em>&amp;</em>
          <span>{wedding.brideFull || wedding.bride}</span>
        </p>
        <Divider />
        <p className="invite-text">{wedding.invitation}</p>
        <p className="label invite-when">{weekdayOf(wedding)} · {wedding.dateLabel}{ceremony.time ? ` · ${ceremony.time}` : ""}</p>
        <dl className="invite-where">
          {ceremony.name && <div><dt className="label">{same ? `${ceremony.label} & ${reception.label}` : ceremony.label}</dt><dd>{ceremony.name}</dd></div>}
          {!same && reception.name && <div><dt className="label">{reception.label}</dt><dd>{reception.name}</dd></div>}
        </dl>
      </div>
    </section>
  );
}
