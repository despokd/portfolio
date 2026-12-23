// Copies the Directus images that posts link to into the site, so visitors load
// them from here and the CSP can stay at 'self'.
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";

const ASSET_PATH = /^\/assets\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:\/|$)/i;
const TRANSFORM = "width=1600&withoutEnlargement=true&format=webp";
const EXTENSIONS = {
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/avif": "avif",
};

/** @param {{ baseUrl: string, headers: Record<string, string> }} options */
export function createImageDownloader({ baseUrl, headers }) {
  /** @type {Map<string, Promise<{ name: string, data: Buffer }>>} */
  const downloads = new Map();

  async function download(id) {
    const url = `${baseUrl}/assets/${id}?${TRANSFORM}`;
    const response = await fetch(url, { headers });
    if (!response.ok) {
      throw new Error(
        `image ${url} → ${response.status}; is it in the public Directus folder?`
      );
    }
    const type = (response.headers.get("content-type") ?? "").split(";")[0];
    const extension = EXTENSIONS[type];
    if (!extension) throw new Error(`image ${url} has unsupported type "${type}"`);
    return {
      name: `${id}.${extension}`,
      data: Buffer.from(await response.arrayBuffer()),
    };
  }

  return {
    /** Map an image link in a post to the URL the site serves it from. */
    async resolve(href) {
      const url = new URL(href, `${baseUrl}/`);
      const id =
        url.origin === new URL(baseUrl).origin &&
        url.pathname.match(ASSET_PATH)?.[1].toLowerCase();
      // older posts link ../thumbnails/…, which the site serves itself
      if (!id) return href.replace(/^(\.\.\/)+/, "/");

      if (!downloads.has(id)) downloads.set(id, download(id));
      return `/assets/${(await downloads.get(id)).name}`;
    },

    /** Write all images to `directory` and remove ones no longer used. */
    async save(directory) {
      const images = await Promise.all(downloads.values());
      await mkdir(directory, { recursive: true });
      await Promise.all(
        images.map(({ name, data }) => writeFile(new URL(name, directory), data))
      );
      const names = new Set(images.map(({ name }) => name));
      const stale = (await readdir(directory)).filter((n) => !names.has(n));
      await Promise.all(stale.map((n) => rm(new URL(n, directory))));
    },
  };
}
