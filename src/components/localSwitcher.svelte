<script>
  import { HeaderPanelLinks, HeaderPanelLink } from "carbon-components-svelte";
  import { pageLocale, pagePath } from "../services/i18n";
  import { localizedPath } from "../services/paths.js";

  const languages = [
    { title: "Deutsch", locale: "de" },
    { title: "English", locale: "en" },
  ];
</script>

<HeaderPanelLinks>
  {#each languages as { title, locale }}
    <HeaderPanelLink
      href={localizedPath(pagePath, locale)}
      hreflang={locale}
      lang={locale}
      isSelected={locale === pageLocale}
    >
      {title}
    </HeaderPanelLink>
  {/each}
</HeaderPanelLinks>
