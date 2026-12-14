"use client";
// "Order of the Day": a quiet programme — each moment's time on the left of a hairline, the moment on the right,
// with a small sage dot where they meet (without times: numbered steps down a centred line).
// Moments fade in as they scroll into view (.reveal).
import { IconPin } from "./Icons";

type Item = { time: string; label: string; place?: string; note?: string; icon?: string };

export default function Timeline({ items }: { items: Item[] }) {
  // no times set yet: a simple numbered sequence down a centred line, rather than an empty time column
  const timed = items.some((s) => s.time.trim());
  return (
    <ol className={`tl ${timed ? "" : "tl-untimed"}`}>
      {items.map((s, i) => (
        <li key={s.label + i} className={`tl-item reveal d${Math.min(i, 3) + 1}`}>
          {timed ? <span className="tl-time">{s.time}</span> : <span className="tl-step" aria-hidden>{String(i + 1).padStart(2, "0")}</span>}
          <span className="tl-dot" aria-hidden />
          <div className="tl-text">
            <span className="tl-label">{s.label}</span>
            {s.place && <span className="tl-place"><IconPin aria-hidden />{s.place}</span>}
            {s.note && <span className="tl-note">{s.note}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
