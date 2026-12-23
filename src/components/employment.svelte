<script>
  import { Tile, Column } from "carbon-components-svelte";
  import { _, localString } from "../services/i18n";
  import dateFormat from "dateformat";

  let { employment } = $props();

  const title = $derived(employment.title[$localString] ?? "");
  const description = $derived(
    employment.description?.[$localString] ?? ""
  );

  const dateFormated = "mm/yyyy";
  const dateFrom = $derived(new Date(employment.from));
  // no end date in Directus = current position
  const dateTo = $derived(employment.to ? new Date(employment.to) : null);
  const isActive = $derived(!dateTo || dateTo >= new Date());
</script>

<Column sm={4} class="employment">
  <a href={employment.url} target="_blank">
    <Tile class={isActive ? undefined : "tile--light"}>
      <p class="institution">{employment.institution[$localString]}</p>
      <p class="title">{title}</p>
      {#if description}
        <p class="description">{description}</p>
      {/if}
      <p class="employed">
        {dateFormat(dateFrom, dateFormated)}
        {#if !dateTo || dateFormat(dateFrom, dateFormated) !== dateFormat(dateTo, dateFormated)}
          -
          <span class={{ "text-highlight": isActive }}>
            {isActive ? $_("app.now") : dateFormat(dateTo, dateFormated)}
          </span>
        {/if}
      </p>
    </Tile>
  </a>
</Column>

<style>
  a {
    text-decoration: none;
  }
  p {
    padding: 0;
  }

  .institution {
    text-decoration: underline;
    text-decoration-color: var(--cds-link-inverse);
  }
  .institution,
  .title,
  .description {
    margin-bottom: var(--cds-spacing-01);
  }
  .institution,
  .employed,
  .description {
    color: var(--cds-text-secondary);
    font-size: var(--cds-body-compact-01-font-size);
  }
  .title {
    font-size: var(--cds-body-compact-02-font-size);
  }

  .title,
  .employed {
    text-decoration: 0 solid transparent;
  }

  .text-highlight {
    color: var(--cds-interactive);
  }
</style>
