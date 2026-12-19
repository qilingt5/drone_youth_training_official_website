import type { CSSProperties } from "react";
import type { Credit } from "@/content/media";

type Props = {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  /** Shown as a small link on the image when the photo needs attribution. */
  credit?: Credit;
  /** Already-translated credit text, e.g. "Photo: Josh Sorenson, CC0 1.0". */
  creditText?: string;
  loading?: "lazy" | "eager";
  width?: number;
  height?: number;
};

/**
 * A photograph with its attribution. Images come from the admin Media
 * library (uploads or bundled photos), so plain <img> is used rather than
 * next/image: no remote-domain or optimizer configuration is needed.
 */
export function Photo({ src, alt, className, style, credit, creditText, loading = "lazy", width, height }: Props) {
  return (
    <span className={`media ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading={loading} decoding="async" style={style} width={width || undefined} height={height || undefined} />
      {credit && creditText ? (
        <a className="media-credit" href={credit.sourceUrl || credit.licenseUrl} target="_blank" rel="noopener noreferrer">
          {creditText}
        </a>
      ) : null}
    </span>
  );
}
