"use client";
import { useEffect } from "react";

// One light scroll loop for the page's motion:
//  · --scroll on <html>: how far down the page is (0–1), drawn as the thin gold line under the nav
//  · --py on every [data-parallax] element: a small offset that makes floral corners drift as the page moves
//    (data-parallax is the speed; positive drifts against the scroll, negative with it)
// Nothing moves for visitors who ask for reduced motion.
export default function ScrollFX() {
  useEffect(() => {
    const html = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = html.scrollHeight - window.innerHeight;
      html.style.setProperty("--scroll", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
      if (still) return;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return; // off screen: leave it be
        const speed = parseFloat(el.dataset.parallax || "0");
        el.style.setProperty("--py", `${((r.top + r.height / 2 - vh / 2) * speed).toFixed(1)}px`);
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return null;
}
