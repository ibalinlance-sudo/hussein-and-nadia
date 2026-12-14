"use client";
import { useWedding } from "./WeddingProvider";

// The couple's initials, typeset (H | N) and taking the surrounding colour. Artwork uploaded in the dashboard
// (wedding.monogramImage, a shape-only PNG) is used instead when there is one, as a CSS mask.
export default function Monogram({ className = "" }: { className?: string }) {
  const wedding = useWedding();
  const [a, b] = wedding.monogram;
  if (wedding.monogramImage) {
    const mask = `url("${wedding.monogramImage}")`;
    return <span className={`monogram ${className}`} role="img" aria-label={`${a}${b} monogram`} style={{ WebkitMaskImage: mask, maskImage: mask }} />;
  }
  return (
    <span className={`monogram monogram-type ${className}`} role="img" aria-label={`${a} and ${b}`}>
      <span aria-hidden>{a}</span><i aria-hidden /><span aria-hidden>{b}</span>
    </span>
  );
}
