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
  const dateTo = $derived(
    !isNaN(Date.parse(employment.to)) ? new Date(employment.to) : employment.to
  );
  const isActive = $derived(
    dateTo === "now" || dateTo === "" || dateTo >= new Date()
  );
  const isHighlight = $derived(isActive || employment.isHighlight);
</script>

<Column sm={4} class="employment">
  <a href={employment.url} target="_blank">
    <Tile class={isHighlight ? undefined : "tile--light"}>
      <p class="institution">{employment.institution}</p>
      <p class="title">{title}</p>
      {#if description}
        <p class="description">{description}</p>
      {/if}
      <p class="employed">
        {dateFrom instanceof Date
          ? dateFormat(dateFrom, dateFormated)
          : dateFrom}
        {#if !(dateTo instanceof Date) || dateFormat(dateFrom, dateFormated) !== dateFormat(dateTo, dateFormated)}
          -
          <span class={{ "text-highlight": isActive }}>
            {#if dateTo instanceof Date}
              {dateTo >= new Date()
                ? $_('app.now')
                : dateFormat(dateTo, dateFormated)}
            {:else}
              {$_('app.now')}
            {/if}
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
