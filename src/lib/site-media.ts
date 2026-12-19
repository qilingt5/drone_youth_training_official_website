import type { Credit } from "@/content/media";
import { getSiteImages, listMedia, mediaUrl, type MediaItem, type SiteImages } from "@/lib/media-store";

export type ResolvedImage = {
  id: string;
  src: string;
  /** English alt text; translate with t.content(mediaAltKey(id), alt). */
  alt: string;
  width: number;
  height: number;
  title: string;
  credit?: Credit;
};

function resolve(item: MediaItem): ResolvedImage {
  return { id: item.id, src: mediaUrl(item), alt: item.alt, width: item.width, height: item.height, title: item.title, credit: item.credit };
}

/** Everything the public site needs to render its images. */
export async function loadSiteMedia() {
  const [items, site] = await Promise.all([listMedia(), getSiteImages()]);
  const byId = new Map(items.map((m) => [m.id, resolve(m)]));
  const get = (id: string) => byId.get(id);
  return {
    site: site as SiteImages,
    hero: get(site.hero),
    poster: get(site.videoPoster),
    gallery: site.gallery.map(get).filter((x): x is ResolvedImage => Boolean(x)),
    /** A program's image: a library id, or a URL/path to an image hosted elsewhere. */
    courseImage(value: string): ResolvedImage | undefined {
      const found = get(value);
      if (found) return found;
      if (/^(https?:\/\/|\/)/.test(value)) return { id: value, src: value, alt: "", width: 0, height: 0, title: "" };
      return undefined;
    },
  };
}
