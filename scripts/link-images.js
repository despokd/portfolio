// Copies the preview images of linked sites into the site, so visitors never
// load anything from those sites and the CSP can stay at 'self'.
import { createHash } from "node:crypto";
import sharp from "sharp";

const MAX_BYTES = 10_000_000;
const MAX_PIXELS = 50_000_000;
/** Cards are about 400px wide, doubled for high-density screens */
const MAX_SIZE = 800;

/** Read a body, giving up as soon as it exceeds the size limit. */
async function readLimited(response) {
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new Error("image too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/**
 * Download a remote image, or return null if it cannot be used. The source is
 * untrusted, so only freshly encoded WebP pixels are published: SVGs are
 * rasterized, and metadata and scripts are dropped.
 * @param {string} url
 * @returns {Promise<{ name: string, data: Buffer } | null>}
 */
export async function downloadPreviewImage(url) {
  try {
    if (!/^https?:$/.test(new URL(url).protocol)) return null;

    const response = await fetch(url, {
      headers: {
        accept: "image/*",
        "user-agent": "Mozilla/5.0 (compatible; link-preview)",
      },
      signal: AbortSignal.timeout(15_000),
    });
    const type = response.headers.get("content-type")?.toLowerCase() ?? "";
    if (!response.ok || !type.startsWith("image/")) {
      await response.body?.cancel();
      return null;
    }

    const data = await sharp(await readLimited(response), { limitInputPixels: MAX_PIXELS })
      .rotate()
      .resize({ width: MAX_SIZE, height: MAX_SIZE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
    return { name: `${hash}.webp`, data };
  } catch {
    return null;
  }
}
