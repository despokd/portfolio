// Access to the Directus API for the content scripts.
//
// Env: DIRECTUS_URL (default https://directus.kdomaratius.de),
//      DIRECTUS_TOKEN (user who can read files; the public role can read the
//      content but not the images that posts link to).
export const BASE_URL = (
  process.env.DIRECTUS_URL ?? "https://directus.kdomaratius.de"
).replace(/\/$/, "");

const TOKEN = process.env.DIRECTUS_TOKEN;
export const HEADERS = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};

/** GET a Directus items endpoint and return its `data`. */
export async function items(collection, query) {
  const url = `${BASE_URL}/items/${collection}?${new URLSearchParams(query)}`;
  const response = await fetch(url, {
    headers: HEADERS,
  });
  if (!response.ok) {
    throw new Error(`${url} → ${response.status} ${await response.text()}`);
  }
  return (await response.json()).data;
}
