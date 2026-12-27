// Looks up a preview (title, description, image) for every published item of
// the Directus collection `bookmarks` and writes them to src/link-previews.json,
// which the app imports at build time. Runs before `npm run build` / `dev`.
import { existsSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { items } from "./directus.js";
import { downloadPreviewImage } from "./link-images.js";
import { fetchLinkMetadata } from "./link-metadata.js";

const OUTPUT = new URL("../src/link-previews.json", import.meta.url);
const IMAGES = new URL("../public/link-previews/", import.meta.url);

/** A site that is down must not break the build: its host name is the title. */
async function preview({ url, note, favorite }) {
  const hostname = new URL(url).hostname.replace(/^www\./, "");
  const fallback = {
    url,
    note: note || null,
    favorite: favorite === true,
    hostname,
    title: hostname,
    description: "",
    image: null,
  };
  try {
    const { title, description, image } = await fetchLinkMetadata(url);
    return {
      ...fallback,
      title: title || hostname,
      description: description ?? "",
      image: image ? await downloadPreviewImage(image) : null,
    };
  } catch (error) {
    console.warn(`No preview for ${url}: ${error.cause?.code ?? error.message}`);
    return { ...fallback, failed: true };
  }
}

async function fetchPreviews() {
  const bookmarks = await items("bookmarks", {
    fields: "url,note,favorite",
    "filter[status][_eq]": "published",
    sort: "sort",
    limit: "-1",
  });
  const previews = await Promise.all(bookmarks.map(preview));
  if (previews.length > 0 && previews.every(({ failed }) => failed)) {
    throw new Error("none of the linked sites could be reached");
  }
  return previews;
}

async function save(previews) {
  // start empty, so images no longer used disappear
  await rm(IMAGES, { recursive: true, force: true });
  await mkdir(IMAGES, { recursive: true });
  await Promise.all(
    previews
      .filter(({ image }) => image)
      .map(({ image }) => writeFile(new URL(image.name, IMAGES), image.data))
  );
  const output = previews.map(({ image, failed, ...link }) => ({
    ...link,
    image: image && `/link-previews/${image.name}`,
  }));
  await writeFile(OUTPUT, JSON.stringify(output, null, 2) + "\n");
  console.log(`Wrote previews of ${output.length} links → src/link-previews.json`);
}

try {
  await save(await fetchPreviews());
} catch (error) {
  // Offline local work can keep using the last previews; CI cannot.
  if (existsSync(OUTPUT) && !process.env.CI) {
    console.warn(
      `Could not fetch links (${error.message}); using existing src/link-previews.json`
    );
  } else {
    console.error(`Could not fetch links: ${error.message}`);
    process.exit(1);
  }
}
