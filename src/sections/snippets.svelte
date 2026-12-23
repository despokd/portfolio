<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { Grid } from "carbon-components-svelte";
  import Section from "../components/section.svelte";
  import SnippetList from "../components/snippetList.svelte";

  const latest = content.snippets.slice(0, 4);
</script>

<div class="hide-on-print">
  <Section id="snippets" title={$_("snippets.title")}>
    <Grid>
      <SnippetList snippets={latest} />
      <a href="/snippets">{$_("snippets.all")} ({content.snippets.length})</a>
    </Grid>
  </Section>
</div>
