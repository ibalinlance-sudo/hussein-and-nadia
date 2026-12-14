"use client";
// Save the Date: the day set large between its month and year, a small calendar page with the date circled
// by hand, "add to calendar" links and a closing line, over a few soft drifting bubbles.
import { weddingParts, googleCalendarUrl, downloadIcs, weekdayOf } from "@/lib/date";
import { useWedding } from "./WeddingProvider";
import { IconCalendar, Divider } from "./Icons";
import Bubbles from "./Bubbles";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["S", "M", "T", "W", "T", "F", "S"];

export default function SaveTheDate() {
  const wedding = useWedding();
  const { year, month, day } = weddingParts(wedding);
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  // leading blanks, then the month's days (no neighbouring months: a cleaner page)
  const cells = [...Array.from({ length: first }, () => 0), ...Array.from({ length: days }, (_, i) => i + 1)];
  const weekday = weekdayOf(wedding);

  return (
    <section id="save-the-date" className="section savedate bg-champagne">
      {/* soft bubbles drifting up behind the words */}
      <Bubbles seed={1} />
      <div className="narrow center">
        <header className="sec-head reveal">
          <p className="label">Save the Date</p>
          <h2 className="title">Mark your <em>calendar</em></h2>
          <Divider />
        </header>

        <div className="sd-date reveal d1" aria-label={`${weekday}, ${MONTHS[month]} ${day}, ${year}`}>
          <span className="label sd-side">{weekday}</span>
          <span className="sd-rule" aria-hidden />
          <span className="sd-day">{day}</span>
          <span className="sd-rule" aria-hidden />
          <span className="label sd-side">{MONTHS[month]} {year}</span>
        </div>
        {wedding.ceremony.time && <p className="sd-time reveal d1">at {wedding.ceremony.time}</p>}

        <div className="sd-cal reveal reveal-zoom d2" role="grid" aria-label={`${MONTHS[month]} ${year}`}>
          <p className="sd-cal-month">
            <svg className="sd-sprig" viewBox="0 0 60 16" aria-hidden>
              <path d="M2 8h56" /><path d="M30 8c-4-5-10-6-14-4 3 4 9 5 14 4ZM30 8c4-5 10-6 14-4-3 4-9 5-14 4Z" />
            </svg>
            <span>{MONTHS[month]} <small>{year}</small></span>
          </p>
          {DOW.map((d, i) => <span key={i} className="dow" aria-hidden>{d}</span>)}
          {cells.map((n, i) => (
            <span key={i} className={`day ${n === day ? "target" : ""}`} aria-current={n === day ? "date" : undefined}>
              {n === day && <span className="sd-heart" aria-hidden>♥</span>}
              <b>{n || ""}</b>
              {n === day && (
                <svg className="sd-ink" viewBox="0 0 60 60" aria-hidden>
                  <path pathLength={1} d="M33 7C49 6 57 18 55 31c-2 15-17 24-31 21C10 49 3 36 7 23 11 12 22 5 38 8" />
                </svg>
              )}
            </span>
          ))}
        </div>

        <div className="sd-actions reveal d3">
          <a className="btn btn-sm" href={googleCalendarUrl(wedding)} target="_blank" rel="noopener noreferrer"><IconCalendar /> Google Calendar</a>
          <button type="button" className="btn btn-sm" onClick={() => downloadIcs(wedding)}><IconCalendar /> Apple / Outlook</button>
        </div>

        <div className="sd-note reveal d3">
          <p>Two hearts, one promise, and a day we&rsquo;ll remember forever &mdash; we would be honoured to have you there.</p>
          <span className="label">Formal invitation &amp; RSVP below</span>
        </div>
      </div>
    </section>
  );
}
