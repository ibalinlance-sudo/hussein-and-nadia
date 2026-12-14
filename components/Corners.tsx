// Floral corner pieces (public/decoration/corner-*.webp, from the couple's artwork) for a section or a card.
// Each piece blooms in from its own corner as it scrolls into view (.reveal), drifts gently with the scroll
// (data-parallax, see ScrollFX) and sways a little. Always shown at its own proportions — never stretched or cropped.
// Styles: app/styles/decor.css ("Corners")
type Corner = "tl" | "tr" | "bl" | "br";

const SIZE: Record<Corner, [number, number]> = { tl: [589, 496], tr: [633, 475], bl: [582, 504], br: [647, 526] };

export default function Corners({ at, size = "md", drift = 0.05 }: { at: Corner[]; size?: "sm" | "md" | "lg"; drift?: number }) {
  return (
    <>
      {at.map((c) => (
        <span key={c} className={`corner corner-${c} corner-${size}`} data-parallax={c[0] === "t" ? drift : -drift} aria-hidden>
          <span className="corner-sway">
            <img className="corner-img reveal" src={`/decoration/corner-${c}.webp`} alt="" width={SIZE[c][0]} height={SIZE[c][1]} loading="lazy" decoding="async" />
          </span>
        </span>
      ))}
    </>
  );
}
