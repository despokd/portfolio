import { derived } from "svelte/store";
import { addMessages, dictionary, init, locale, _ } from "svelte-i18n";
import { localizedPath, parsePath } from "./paths.js";

// The address decides the language. Links load a new page, so it never
// changes while the app is running.
const { locale: pageLocale, path: pagePath } = parsePath(window.location.pathname);

init({ fallbackLocale: pageLocale, initialLocale: pageLocale });

async function setupI18n() {
  const response = await fetch(`/lang/${pageLocale}.json`);
  addMessages(pageLocale, await response.json());
}

/** Link to a page in the current language. */
const localHref = (path) => localizedPath(path, pageLocale);

// init() sets the locale before its messages are fetched, so check for those
const isLocaleLoaded = derived(
  [locale, dictionary],
  ([$locale, $dictionary]) => $locale in $dictionary
);

const localString = derived(locale, ($locale) => $locale);

export { _, localHref, localString, pageLocale, pagePath, setupI18n, isLocaleLoaded };
