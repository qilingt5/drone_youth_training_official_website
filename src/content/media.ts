/**
 * TEMPORARY PLACEHOLDER MEDIA
 * ---------------------------------------------------------------------------
 * Every image and video on the site is referenced from here, so replacing the
 * placeholders with original program media is a one-file change.
 *
 * The URLs point to existing public online resources (Unsplash photos under
 * the Unsplash License; the MDN CC0 sample video). Each image also gets a
 * picsum.photos fallback and, as a last resort, a locally drawn SVG, so the
 * layout never shows a broken image if a remote file moves.
 *
 * Before launch: replace with your own photos/video (with guardian media
 * consent for any student who appears) and remove this notice.
 */

export type MediaImage = {
  /** Ordered list of URLs to try. */
  sources: string[];
  credit: string;
  creditUrl: string;
};

const unsplash = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
const picsum = (seed: string, w = 1600, h = 1000) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

function image(unsplashId: string, seed: string, w?: number): MediaImage {
  return {
    sources: [unsplash(unsplashId, w), picsum(seed)],
    credit: "Unsplash",
    creditUrl: `https://unsplash.com/photos/${unsplashId.replace(/^photo-/, "")}`,
  };
}

export const media = {
  hero: image("photo-1473968512647-3e447244af8f", "skyward-hero", 2000),
  inFlight: image("photo-1508614589041-895b88991e3e", "skyward-flight"),
  tabletop: image("photo-1527977966376-1c8408f9f108", "skyward-table"),
  aerial: image("photo-1469474968028-56623f02e42e", "skyward-aerial"),
  parts: image("photo-1506947411487-a56738267384", "skyward-parts"),
  controller: image("photo-1521405924368-64c5b84bec60", "skyward-controller"),
  coast: image("photo-1500530855697-b586d89ba3ee", "skyward-coast"),
} satisfies Record<string, MediaImage>;

export type MediaKey = keyof typeof media;

/** Resolve a course image field: a media key ("aerial") or a full URL. */
export function resolveImage(value: string): MediaImage {
  if (value in media) return media[value as MediaKey];
  if (/^https?:\/\//.test(value)) return { sources: [value], credit: "", creditUrl: value };
  return media.inFlight;
}

export const galleryImages: { media: MediaImage; altKey: `gallery.alt.${1 | 2 | 3 | 4 | 5 | 6}` }[] = [
  { media: media.inFlight, altKey: "gallery.alt.1" },
  { media: media.tabletop, altKey: "gallery.alt.2" },
  { media: media.aerial, altKey: "gallery.alt.3" },
  { media: media.parts, altKey: "gallery.alt.4" },
  { media: media.controller, altKey: "gallery.alt.5" },
  { media: media.coast, altKey: "gallery.alt.6" },
];

/** Placeholder video: MDN's CC0 sample clip, shown with a drone poster image. */
export const classVideo = {
  sources: [
    { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm", type: "video/webm" },
    { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", type: "video/mp4" },
  ],
  poster: media.inFlight.sources[0],
  creditUrl: "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video",
};
