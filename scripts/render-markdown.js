// Renders the Markdown of a Directus post to HTML with highlighted code, so the
// browser needs neither a Markdown parser nor a highlighter.
import hljs from "highlight.js";
import { Marked } from "marked";

/** Fence languages the posts use that highlight.js knows by another name. */
const LANGUAGE_ALIASES = { svelte: "xml", vb: "vbscript-html" };

const escapeAttribute = (value) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const renderer = {
  code({ text, lang }) {
    const name = (lang ?? "").trim().split(/\s+/)[0].toLowerCase();
    const language = hljs.getLanguage(LANGUAGE_ALIASES[name] ?? name)
      ? (LANGUAGE_ALIASES[name] ?? name)
      : "plaintext";
    const { value } = hljs.highlight(text, { language });
    const label = name ? ` data-language="${escapeAttribute(name)}"` : "";
    return `<pre tabindex="0"${label}><code>${value}</code></pre>\n`;
  },
};

/**
 * @param {string | null} markdown
 * @param {(href: string) => string | Promise<string>} resolveImage maps an
 *   image link in the post to the URL the site serves it from
 * @returns {Promise<string>}
 */
export const renderMarkdown = (markdown, resolveImage) =>
  new Marked({
    async: true,
    async walkTokens(token) {
      if (token.type === "image") token.href = await resolveImage(token.href);
    },
    renderer,
  }).parse(markdown ?? "");
