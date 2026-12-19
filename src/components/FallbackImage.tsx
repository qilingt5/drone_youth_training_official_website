"use client";

import { useEffect, useRef, useState } from "react";

/** Last-resort placeholder: a drone silhouette drawn locally, no network needed. */
const SVG_FALLBACK = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b3d91"/><stop offset="1" stop-color="#16a3b8"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><g fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="10" stroke-linecap="round"><path d="M330 250h140M400 215v70M300 190l70 45M500 190l-70 45M300 310l70-45M500 310l-70-45"/><ellipse cx="280" cy="180" rx="60" ry="14"/><ellipse cx="520" cy="180" rx="60" ry="14"/><ellipse cx="280" cy="320" rx="60" ry="14"/><ellipse cx="520" cy="320" rx="60" ry="14"/></g><rect x="370" y="228" width="60" height="44" rx="10" fill="#ffffff" fill-opacity=".9"/></svg>`,
)}`;

type Props = {
  sources: string[];
  alt: string;
  className?: string;
  /** Visible label for placeholder media (already translated). */
  badge?: string;
  loading?: "lazy" | "eager";
};

/**
 * Plain <img> that walks through `sources` on error, ending with a local SVG.
 * Remote placeholder URLs are not run through next/image so that no remote
 * domain configuration or image optimizer access is required.
 */
export function FallbackImage({ sources, alt, className, badge, loading = "lazy" }: Props) {
  const all = [...sources, SVG_FALLBACK];
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLImageElement>(null);

  // If the image failed before hydration, onError never fired: check now.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setIndex((i) => Math.min(i + 1, all.length - 1));
  }, [all.length]);

  return (
    <span className={`media ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref}
        src={all[index]}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={() => setIndex((i) => Math.min(i + 1, all.length - 1))}
      />
      {badge ? <span className="media-badge">{badge}</span> : null}
    </span>
  );
}
