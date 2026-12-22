<script>
  import data from "../data.json";
  import { _ } from "svelte-i18n";
  import { localString } from "../services/i18n";
  import { Grid, Row, Column } from "carbon-components-svelte";
  import Section from "../components/section.svelte";
  import Employment from "../components/employment.svelte";

  const orderedByDate = [...data.cv].sort((a, b) =>
    new Date(a.from) < new Date(b.from)
      ? 1
      : new Date(a.from).getTime() === new Date(b.from).getTime()
      ? a.institution > b.institution
        ? 1
        : -1
      : -1
  );

  /* 
    order by category
    add employments without category to default
  */
  const orderedByCategory = Object.fromEntries(
    Object.entries({ default: {}, ...data.cvCategories }).map(
      ([key, cat]) => [key, { ...cat, employments: [] }]
    )
  );
  orderedByDate.forEach((employment) => {
    const category = employment.category ? employment.category : "default";
    orderedByCategory[category].employments.push(employment);
  });
</script>

<Section id="cv" title={$_("cv.title")}>
  <Grid>
    <Row>
      {#each Object.entries(orderedByCategory) as category, key}
        {#if category[0] !== "default"}
          <Column sm={4}>
            <h3 class={"name-" + key}>
              {category[1].name[$localString] ?? ""}
            </h3>
          </Column>
        {/if}
        {#each category[1].employments as employment}
          <Employment {employment} />
        {/each}
      {/each}
    </Row>
  </Grid>
</Section>

<style>
  h3 {
    margin-top: var(--cds-spacing-06);
    margin-bottom: var(--cds-spacing-04);
  }
  .name-1 {
    margin-top: 0;
  }
</style>
