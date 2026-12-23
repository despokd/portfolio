<script>
  import { date } from "svelte-i18n";
  import { localString } from "../services/i18n";

  /** @type {{ snippet: { date: string, tags: { name: Record<string, string>, highlighted: boolean }[] } }} */
  let { snippet } = $props();
</script>

<p>
  <time datetime={snippet.date}>
    {$date(new Date(snippet.date), { dateStyle: "long", timeZone: "UTC" })}
  </time>
  {#each snippet.tags as tag}
    <span class={{ highlighted: tag.highlighted }}>{tag.name[$localString]}</span>
  {/each}
</p>

<style>
  p {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--cds-spacing-04);
    padding: 0;
    color: var(--cds-text-secondary);
    font-size: var(--cds-body-compact-01-font-size);
  }

  .highlighted {
    color: var(--cds-text-primary);
    font-weight: 700;
  }
</style>
