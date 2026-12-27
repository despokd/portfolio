<script>
  import content from "../content.json";
  import links from "../link-previews.json";
  import { _ } from "svelte-i18n";
  import { Grid } from "carbon-components-svelte";
  import { localString } from "../services/i18n";
  import { linksPage } from "../services/head.js";
  import Meta from "../components/meta.svelte";
  import LinkList from "../components/linkList.svelte";
  import Footer from "../sections/footer.svelte";

  const page = $derived(
    linksPage(content, links, $localString, {
      title: $_("links.title"),
      description: $_("links.description"),
    })
  );
</script>

<Meta {page} />

<Grid>
  <h1>{$_("links.title")}</h1>
  <LinkList {links} />
</Grid>
<Footer />

<style>
  h1 {
    margin: var(--cds-spacing-07) 0 var(--cds-spacing-06);
  }
</style>
