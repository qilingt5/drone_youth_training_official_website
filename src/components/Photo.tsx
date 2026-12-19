import type { Photo as PhotoData } from "@/content/media";
import { photoPage } from "@/content/media";

type Props = {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  className?: string;
  /** Source photo, used for the on-image credit link. */
  photo?: PhotoData;
  /** Already-translated credit text, e.g. "Photo: Josh Sorenson, CC0 1.0". */
  credit?: string;
  loading?: "lazy" | "eager";
};

/**
 * A real photograph with its attribution. Remote photos are not run through
 * next/image so no remote-domain or optimizer configuration is needed; the
 * responsive srcset comes from Wikimedia's own thumbnail sizes instead.
 */
export function Photo({ src, srcSet, sizes = "(max-width: 720px) 100vw, 50vw", alt, className, photo, credit, loading = "lazy" }: Props) {
  return (
    <span className={`media ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={alt} loading={loading} decoding="async" />
      {photo && credit ? (
        <a className="media-credit" href={photoPage(photo)} target="_blank" rel="noopener noreferrer">
          {credit}
        </a>
      ) : null}
    </span>
  );
}
