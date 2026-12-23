<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { Grid } from "carbon-components-svelte";
  import Meta from "../components/meta.svelte";
  import SnippetList from "../components/snippetList.svelte";
  import Footer from "../sections/footer.svelte";
</script>

<Meta title={$_("snippets.title")} />

<Grid>
  <h1>{$_("snippets.title")}</h1>
  <SnippetList snippets={content.snippets} />
</Grid>
<Footer />

<style>
  h1 {
    margin: var(--cds-spacing-07) 0 var(--cds-spacing-06);
  }
</style>
