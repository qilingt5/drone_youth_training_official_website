import fs from "node:fs";
import path from "node:path";

/**
 * TEMPORARY MEDIA: real drone photographs from Wikimedia Commons
 * ---------------------------------------------------------------------------
 * Every image on the site is referenced from here, so replacing them with
 * original program photos is a one-file change.
 *
 * Each entry is a freely licensed photo on Wikimedia Commons. The license and
 * author were taken from the file's Commons description page. CC BY and
 * CC BY-SA require attribution, which the site shows on each image and in the
 * footer's photo-credits list. Keep that list if you keep the photos.
 *
 * The photos are stored in public/photos/<id>.jpg (downloaded with
 * `npm run photos:download`) and served by the site itself. If a file is
 * missing, that photo falls back to Wikimedia's own `Special:FilePath` URL.
 *
 * Before launch: replace these with your own photos (with guardian media
 * consent for any student who appears), or keep the credits in place.
 */

export type Photo = {
  /** Key in `media`; also the local file name public/photos/<id>.jpg. */
  id: string;
  /** Exact Commons file name (spaces as underscores). */
  file: string;
  author: string;
  license: string;
  licenseUrl: string;
};

const LICENSES = {
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "Unsplash License": "https://unsplash.com/license",
} as const;

function commons(file: string, author: string, license: keyof typeof LICENSES): Omit<Photo, "id"> {
  return { file, author, license, licenseUrl: LICENSES[license] };
}

const photos = {
  // Hero: a white camera quadcopter flying over the sea (via Pexels).
  hero: commons("Quadcopter_camera_drone_in_flight.jpg", "Josh Sorenson", "CC0 1.0"),
  // Small ducted indoor "whoop" trainer, the kind beginners fly.
  whoop: commons("Whoop_drone_Meteor65.jpg", "SokilFPV", "CC BY-SA 4.0"),
  // A small hand-built racing quadcopter on a carbon-fibre frame.
  frame: commons("XLabs_Shrike_V2_200_mm_quadcopter_frame_with_components.jpg", "Lucasbosch", "CC BY-SA 3.0"),
  // FPV quadcopter, goggles and transmitter outdoors.
  fpvKit: commons("Remote_Control_FPV_drone_FPV_Goggles.jpg", "Wacou123", "CC BY-SA 4.0"),
  // Aerial photo taken by a drone over a wildlife refuge.
  aerialRefuge: commons("F_DJI_0117.jpg", "Toniklemm", "CC BY-SA 4.0"),
  // Drone workshop in Scheveningen: people learning to fly indoors.
  workshop: commons("Mensen_die_leren_met_een_drone_te_vliegen.jpg", "Peter van der Sluijs", "CC BY-SA 3.0"),
  // Indoor drone instruction session.
  instruction: commons("Drone_instruction_is_important.jpg", "Peter van der Sluijs", "CC BY-SA 3.0"),
  phantom: commons("DJI_Phantom_4_in_Flight_March_2016.jpg", "Doodybutch", "CC BY-SA 4.0"),
  mavic4: commons("DJI_Mavic_4_Pro_Drone_in_Flight_Napeague_New_York.jpg", "Hayden Soloviev", "CC BY 4.0"),
  mavicPro: commons("DJI_Mavic_Pro.jpg", "Sinky", "CC BY-SA 4.0"),
  propeller: commons("Propeller_of_a_Quadcopter_-_Top_view.JPG", "Ali.yusuf7", "CC BY-SA 4.0"),
  aerialCity: commons("North_Park_San_Diego_Sunset_Aerial_Photography.jpg", "Daniel Travers", "CC BY 2.0"),
  aerialCoast: commons("Aerial_view_of_the_southwest_of_Mauritius_(53698214005).jpg", "dronepicr", "CC BY 2.0"),
  spark: commons("DJI_Spark_in_flight_(front).jpg", "Jedesto", "CC BY-SA 4.0"),
  quadcopter: commons("Quadcopter_Drone_in_flight.jpg", "Project Kei", "CC BY-SA 4.0"),
  pilot: commons("Drone_flying_(Unsplash).jpg", "Samuel Schwendener", "Unsplash License"),
} satisfies Record<string, Omit<Photo, "id">>;

export type MediaKey = keyof typeof photos;

export const media = Object.fromEntries(
  Object.entries(photos).map(([id, photo]) => [id, { ...photo, id }]),
) as Record<MediaKey, Photo>;

/** Width each photo is downloaded at (the hero is shown full-bleed). */
export function downloadWidth(photo: Photo): number {
  return photo.id === "hero" ? 1920 : 1280;
}

const LOCAL_DIR = path.join(process.cwd(), "public", "photos");

/** Site path of the downloaded copy, or null if it has not been downloaded. */
export function localPhoto(photo: Photo): string | null {
  return fs.existsSync(path.join(LOCAL_DIR, `${photo.id}.jpg`)) ? `/photos/${photo.id}.jpg` : null;
}

/** Wikimedia's standard thumbnail widths; other widths are rounded to these. */
const WIDTHS = [500, 960, 1280, 1920] as const;

/** Wikimedia's URL for the photo at a given width (redirects to its thumbnail server). */
export function remotePhotoUrl(photo: Photo, width: number = 1280): string {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(photo.file)}?width=${width}`;
}

/** The URL the site uses: the local copy when present, otherwise Wikimedia. */
export function photoUrl(photo: Photo, width: number = 1280): string {
  return localPhoto(photo) ?? remotePhotoUrl(photo, width);
}

/** Responsive sources for remote photos; local copies are a single file. */
export function photoSrcSet(photo: Photo): string | undefined {
  if (localPhoto(photo)) return undefined;
  return WIDTHS.map((w) => `${remotePhotoUrl(photo, w)} ${w}w`).join(", ");
}

/** The photo's Commons description page (author, license, full resolution). */
export function photoPage(photo: Photo): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.file)}`;
}

/** Human-readable title derived from the file name, for the credits list. */
export function photoTitle(photo: Photo): string {
  return photo.file.replace(/\.[a-z]+$/i, "").replace(/_/g, " ");
}

/**
 * Resolve a program's image field: a media key ("whoop") or, for photos you
 * host yourself, a full URL (shown without a credit).
 */
export function resolveImage(value: string): { src: string; srcSet?: string; photo?: Photo } {
  if (value in media) {
    const photo = media[value as MediaKey];
    return { src: photoUrl(photo), srcSet: photoSrcSet(photo), photo };
  }
  if (/^https?:\/\//.test(value)) return { src: value };
  return resolveImage("phantom");
}

export const galleryImages: { photo: Photo; altKey: `gallery.alt.${1 | 2 | 3 | 4 | 5 | 6}` }[] = [
  { photo: media.workshop, altKey: "gallery.alt.1" },
  { photo: media.pilot, altKey: "gallery.alt.2" },
  { photo: media.instruction, altKey: "gallery.alt.3" },
  { photo: media.aerialCity, altKey: "gallery.alt.4" },
  { photo: media.propeller, altKey: "gallery.alt.5" },
  { photo: media.mavic4, altKey: "gallery.alt.6" },
];

/**
 * Placeholder video: MDN's CC0 sample clip (not drone footage), shown with a
 * real drone photo as its poster until program footage is filmed.
 */
export const classVideo = {
  sources: [
    { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm", type: "video/webm" },
    { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", type: "video/mp4" },
  ],
  poster: photoUrl(media.mavicPro, 1280),
};

/** Every photo the public site displays, for the footer credits list. */
export function photosInUse(courseImages: string[]): Photo[] {
  const used = new Set<Photo>([media.hero, media.mavicPro, ...galleryImages.map((g) => g.photo)]);
  for (const value of courseImages) {
    const photo = resolveImage(value).photo;
    if (photo) used.add(photo);
  }
  return [...used];
}
