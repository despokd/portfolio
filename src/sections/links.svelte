<script>
  import links from "../link-previews.json";
  import { _ } from "svelte-i18n";
  import { Button, Grid } from "carbon-components-svelte";
  import ArrowRight from "carbon-icons-svelte/lib/ArrowRight.svelte";
  import { localHref } from "../services/i18n";
  import Section from "../components/section.svelte";
  import LinkList from "../components/linkList.svelte";

  const favorites = links.filter((link) => link.favorite);
</script>

{#if favorites.length > 0}
  <div class="hide-on-print">
    <Section id="links" title={$_("links.favorites")}>
      <Grid>
        <LinkList links={favorites} />
        <Button href={localHref("/links")} kind="tertiary" icon={ArrowRight}>
          {$_("links.all")} ({links.length})
        </Button>
      </Grid>
    </Section>
  </div>
{/if}
