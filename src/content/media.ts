/**
 * BUNDLED PHOTOS: real drone photographs from Wikimedia Commons
 * ---------------------------------------------------------------------------
 * These seed the admin Media library (Admin → Media library). Staff can upload
 * their own images there and choose which image is used where in
 * Admin → Site images, so this file only matters for the initial setup.
 *
 * Each photo is freely licensed. Author and license come from the file's
 * Commons description page. CC BY and CC BY-SA require attribution, which the
 * site shows on each image and in the footer's photo-credits list.
 *
 * Files live in public/photos/<id>.jpg (`npm run photos:download`). If one is
 * missing, the site falls back to Wikimedia's own Special:FilePath URL.
 */
import fs from "node:fs";
import path from "node:path";

export type Credit = {
  author: string;
  license: string;
  licenseUrl: string;
  /** Where the original can be found (e.g. its Commons page). */
  sourceUrl: string;
};

export type BuiltinPhoto = {
  id: string;
  /** Exact Commons file name (spaces as underscores). */
  commonsFile: string;
  title: string;
  /** English alt text; translated through en.json as content.media.<id>.alt. */
  alt: string;
  width: number;
  height: number;
  credit: Credit;
};

const LICENSES = {
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "Unsplash License": "https://unsplash.com/license",
} as const;

export function commonsPage(file: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
}

function photo(
  id: string,
  commonsFile: string,
  author: string,
  license: keyof typeof LICENSES,
  size: [number, number],
  alt: string,
  /** English title for the admin library, when the Commons file name isn't one. */
  title?: string,
): BuiltinPhoto {
  return {
    id,
    commonsFile,
    title: title ?? commonsFile.replace(/\.[a-z]+$/i, "").replace(/_/g, " "),
    alt,
    width: size[0],
    height: size[1],
    credit: { author, license, licenseUrl: LICENSES[license], sourceUrl: commonsPage(commonsFile) },
  };
}

export const builtinPhotos: BuiltinPhoto[] = [
  photo("hero", "Quadcopter_camera_drone_in_flight.jpg", "Josh Sorenson", "CC0 1.0", [1920, 1280], "A white quadcopter camera drone flying over the sea"),
  photo("whoop", "Whoop_drone_Meteor65.jpg", "SokilFPV", "CC BY-SA 4.0", [1280, 1280], "A small ducted indoor training drone"),
  photo("frame", "XLabs_Shrike_V2_200_mm_quadcopter_frame_with_components.jpg", "Lucasbosch", "CC BY-SA 3.0", [1280, 912], "A small racing quadcopter built on a carbon-fibre frame"),
  photo("fpvKit", "Remote_Control_FPV_drone_FPV_Goggles.jpg", "Wacou123", "CC BY-SA 4.0", [1280, 853], "An FPV drone, video goggles and a backpack on the ground outdoors"),
  photo("aerialRefuge", "F_DJI_0117.jpg", "Toniklemm", "CC BY-SA 4.0", [1280, 853], "Aerial view of forest and grassland taken by a drone"),
  photo("workshop", "Mensen_die_leren_met_een_drone_te_vliegen.jpg", "Peter van der Sluijs", "CC BY-SA 3.0", [1280, 960], "People practising drone flight indoors at a drone workshop", "People learning to fly a drone (workshop)"),
  photo("instruction", "Drone_instruction_is_important.jpg", "Peter van der Sluijs", "CC BY-SA 3.0", [1280, 960], "A pilot flying a drone during an indoor instruction session"),
  photo("phantom", "DJI_Phantom_4_in_Flight_March_2016.jpg", "Doodybutch", "CC BY-SA 4.0", [1280, 853], "A white camera drone flying in front of trees"),
  photo("mavic4", "DJI_Mavic_4_Pro_Drone_in_Flight_Napeague_New_York.jpg", "Hayden Soloviev", "CC BY 4.0", [1280, 857], "A grey camera drone in flight against a cloudy sky"),
  photo("mavicPro", "DJI_Mavic_Pro.jpg", "Sinky", "CC BY-SA 4.0", [1280, 853], "A dark grey folding camera drone in flight"),
  photo("propeller", "Propeller_of_a_Quadcopter_-_Top_view.JPG", "Ali.yusuf7", "CC BY-SA 4.0", [1280, 960], "Top view of a quadcopter propeller mounted on its motor"),
  photo("aerialCity", "North_Park_San_Diego_Sunset_Aerial_Photography.jpg", "Daniel Travers", "CC BY 2.0", [1280, 960], "Aerial photograph of a city neighborhood at sunset, taken by a drone"),
  photo("aerialCoast", "Aerial_view_of_the_southwest_of_Mauritius_(53698214005).jpg", "dronepicr", "CC BY 2.0", [1280, 853], "Aerial view of a mountain peninsula surrounded by a turquoise lagoon"),
  photo("spark", "DJI_Spark_in_flight_(front).jpg", "Jedesto", "CC BY-SA 4.0", [1280, 802], "A small white drone hovering, seen from the front"),
  photo("quadcopter", "Quadcopter_Drone_in_flight.jpg", "Project Kei", "CC BY-SA 4.0", [1280, 720], "A dark quadcopter flying against a blue sky"),
  photo("pilot", "Drone_flying_(Unsplash).jpg", "Samuel Schwendener", "Unsplash License", [1280, 853], "Hands holding a drone controller with a phone showing the live camera view"),
];

/** Which images the site uses on first run, before staff change anything. */
export const defaultSiteImages = {
  hero: "hero",
  heroFocus: { x: 50, y: 50 },
  heroOverlay: 88,
  videoPoster: "mavicPro",
  gallery: ["workshop", "pilot", "instruction", "aerialCity", "propeller", "mavic4"],
};

/** Width each bundled photo is downloaded at (the hero is shown full-bleed). */
export function downloadWidth(p: BuiltinPhoto): number {
  return p.id === "hero" ? 1920 : 1280;
}

/** Wikimedia's URL for the photo at a given width. */
export function remotePhotoUrl(p: BuiltinPhoto, width: number = downloadWidth(p)): string {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(p.commonsFile)}?width=${width}`;
}

/** Local copy when downloaded, otherwise Wikimedia. */
export function builtinUrl(p: BuiltinPhoto): string {
  const local = path.join(process.cwd(), "public", "photos", `${p.id}.jpg`);
  return fs.existsSync(local) ? `/photos/${p.id}.jpg` : remotePhotoUrl(p);
}

/**
 * Placeholder video: MDN's CC0 sample clip (not drone footage). Its cover
 * image is chosen in Admin → Site images.
 */
export const classVideo = {
  sources: [
    { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm", type: "video/webm" },
    { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", type: "video/mp4" },
  ],
};
