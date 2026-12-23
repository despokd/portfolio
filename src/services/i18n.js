import { derived } from "svelte/store";
import { addMessages, dictionary, init, locale, _, date, time, number } from "svelte-i18n";
import config from "../config.js";

const MESSAGE_FILE_URL_TEMPLATE = "/lang/{locale}.json";

const STORAGE_KEY = "locale";
const LOCALES = ["de", "en"];

// keep the chosen language across page loads within the browser session
const storedLang = sessionStorage.getItem(STORAGE_KEY);
const defaultLang = LOCALES.includes(storedLang)
  ? storedLang
  : config.defaultLanguage;
let cachedLocale;

init({ fallbackLocale: defaultLang });

function setupI18n({ withLocale: _locale } = { withLocale: defaultLang }) {
  const messagesFileUrl = MESSAGE_FILE_URL_TEMPLATE.replace(
    "{locale}",
    _locale
  );

  return fetch(messagesFileUrl)
    .then((response) => response.json())
    .then((messages) => {
      addMessages(_locale, messages);

      cachedLocale = _locale;

      sessionStorage.setItem(STORAGE_KEY, _locale);
      locale.set(_locale);
    });
}

function formatDate(date, options) {
  return new Intl.DateTimeFormat(cachedLocale, options).format(new Date(date));
}

// init() sets the locale before its messages are fetched, so check for those
const isLocaleLoaded = derived(
  [locale, dictionary],
  ([$locale, $dictionary]) => $locale in $dictionary
);

const localString = derived(locale, ($locale) => {
  return $locale;
});

const dir = derived(locale, ($locale) => ($locale === "ar" ? "rtl" : "ltr"));

export {
  _,
  locale,
  localString,
  dir,
  setupI18n,
  formatDate,
  isLocaleLoaded,
  date,
  time,
  number,
};
