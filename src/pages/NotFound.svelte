<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { Button, Grid } from "carbon-components-svelte";
  import { localHref, localString } from "../services/i18n";
  import { notFoundPage } from "../services/head.js";
  import Meta from "../components/meta.svelte";
  import Footer from "../sections/footer.svelte";
</script>

<Meta page={notFoundPage(content, $localString, $_("not_found.text"))} />

<Grid>
  <h1>404</h1>
  <p>{$_("not_found.text")}</p>
  <Button href={localHref("/")} kind="tertiary">{$_("not_found.home")}</Button>
</Grid>
<Footer />

<style>
  h1 {
    margin: var(--cds-spacing-07) 0 var(--cds-spacing-04);
  }

  p {
    margin-bottom: var(--cds-spacing-06);
  }
</style>
