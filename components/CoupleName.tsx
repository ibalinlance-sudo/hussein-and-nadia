"use client";
import type { ReactNode } from "react";
import { useWedding } from "./WeddingProvider";

// The couple's names: their lettering artwork (wedding.nameImage, set in the dashboard) when there is one,
// else the typeset fallback passed as children.
export default function CoupleName({ className = "", children }: { className?: string; children: ReactNode }) {
  const wedding = useWedding();
  if (!wedding.nameImage) return <>{children}</>;
  return (
    <img className={`couple-name ${className}`} src={wedding.nameImage} alt={`${wedding.groom} & ${wedding.bride}`}
      width={1400} height={345} decoding="async" fetchPriority="high" />
  );
}
