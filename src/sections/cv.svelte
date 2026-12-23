<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { Grid, Row, Column } from "carbon-components-svelte";
  import Section from "../components/section.svelte";
  import Employment from "../components/employment.svelte";

  // newest first; same start date → alphabetical by institution
  const orderedByDate = [...content.cv].sort(
    (a, b) =>
      new Date(b.from) - new Date(a.from) ||
      a.institution.en.localeCompare(b.institution.en)
  );

  // Directus experience types, in display order
  const categories = ["job", "education"]
    .map((type) => ({
      type,
      employments: orderedByDate.filter((employment) => employment.type === type),
    }))
    .filter((category) => category.employments.length > 0);
</script>

<Section id="cv" title={$_("cv.title")}>
  <Grid>
    <Row>
      {#each categories as category, index}
        <Column sm={4}>
          <h3 class={{ first: index === 0 }}>{$_(`cv.${category.type}`)}</h3>
        </Column>
        {#each category.employments as employment}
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
  .first {
    margin-top: 0;
  }
</style>
