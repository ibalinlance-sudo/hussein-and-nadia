"use client";
import { useWedding } from "./WeddingProvider";
import Monogram from "./Monogram";
import { Divider } from "./Icons";
import Corners from "./Corners";
import { Butterflies } from "./Butterflies";

/** A note of thanks, signed by the couple: the last word before the footer. */
export default function ThankYou() {
  const wedding = useWedding();
  const [line1, line2] = wedding.thanks.title;
  return (
    <section id="thanks" className="section thanks bg-leaf">
      <Corners at={["tl", "tr", "bl", "br"]} size="md" />
      <Butterflies seed={4} spots={[[14, 34], [84, 40], [70, 14]]} />
      <div className="narrow center">
        <p className="label reveal">A Note of Thanks</p>
        <h2 className="title thanks-title reveal d1">
          {line1.replace(/,\s*$/, "")}
          {line2 && <span className="thanks-sub">{line2}</span>}
        </h2>
        <Divider />
        <p className="thanks-body reveal d2">{wedding.thanks.body}</p>
        <div className="thanks-sign reveal d3">
          <span className="thanks-with">With all our love,</span>
          <span className="thanks-names">{wedding.groom} <em>&amp;</em> {wedding.bride}</span>
          <Monogram />
        </div>
      </div>
    </section>
  );
}
