import type { CSSProperties } from "react";

/** Soft bubbles in the motif colours (sage, champagne, ivory, gold) drifting slowly behind a section's words.
 *  `seed` gives each section its own arrangement; the values are fixed, so the server and the browser agree. */
const rand = (i: number, n: number) => { const x = Math.sin(i * 73.13 + n * 11.7) * 43758.5453; return x - Math.floor(x); };
const TONES = ["#a7b59a", "#e6d5b5", "#fffaf0", "#d9c39a"];

export default function Bubbles({ seed = 1, count = 12 }: { seed?: number; count?: number }) {
  return (
    <div className="bubbles" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const k = seed * 31 + i;
        // most keep to the sides, a few small ones wander nearer the middle
        const side = rand(k, 1) < 0.78;
        const x = side ? (rand(k, 2) < 0.5 ? 2 + rand(k, 3) * 16 : 82 + rand(k, 3) * 16) : 24 + rand(k, 3) * 52;
        const size = side ? 18 + rand(k, 4) * 40 : 10 + rand(k, 4) * 12;
        const style = {
          left: `${x.toFixed(1)}%`, top: `${(4 + rand(k, 5) * 90).toFixed(1)}%`, width: size, height: size,
          animationDelay: `-${(rand(k, 6) * 18).toFixed(1)}s`, animationDuration: `${(15 + rand(k, 7) * 12).toFixed(1)}s`,
          "--tone": TONES[i % TONES.length],
        } as CSSProperties;
        return <i key={i} style={style} />;
      })}
    </div>
  );
}
