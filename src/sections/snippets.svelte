<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { Button, Grid } from "carbon-components-svelte";
  import ArrowRight from "carbon-icons-svelte/lib/ArrowRight.svelte";
  import { localHref } from "../services/i18n";
  import Section from "../components/section.svelte";
  import SnippetList from "../components/snippetList.svelte";

  const latest = content.snippets.slice(0, 4);
</script>

<div class="hide-on-print">
  <Section id="snippets" title={$_("snippets.title")}>
    <Grid>
      <SnippetList snippets={latest} />
      <Button href={localHref("/snippets")} kind="tertiary" icon={ArrowRight}>
        {$_("snippets.all")} ({content.snippets.length})
      </Button>
    </Grid>
  </Section>
</div>
