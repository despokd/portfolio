// The language of a page is part of its address: the default language has no
// prefix, every other one does (/snippets, /en/snippets). Free of browser APIs,
// because scripts/build-pages.js uses it too.
import config from "../config.js";

export const LOCALES = ["de", "en"];

const prefix = (locale) => (locale === config.defaultLanguage ? "" : `/${locale}`);

/** Address of a page in a language: "/snippets" → "/en/snippets", "/" → "/en" */
export function localizedPath(path, locale) {
  if (prefix(locale) === "") return path;
  return prefix(locale) + path.replace(/^\/(?=$|#)/, "");
}

/** The reverse: "/en/snippets" → { locale: "en", path: "/snippets" } */
export function parsePath(pathname) {
  const locale = LOCALES.find(
    (l) => prefix(l) && `${pathname}/`.startsWith(`${prefix(l)}/`)
  );
  if (!locale) return { locale: config.defaultLanguage, path: pathname };
  return { locale, path: pathname.slice(prefix(locale).length) || "/" };
}
