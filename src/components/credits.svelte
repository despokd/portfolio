<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { Grid, Row, Column } from "carbon-components-svelte";
  import LogoGithub from "carbon-icons-svelte/lib/LogoGithub.svelte";

  const creator = "Kilian Domaratius";
</script>

<Grid class="credits">
  <Row>
    <Column style="margin-bottom: var(--cds-spacing-04);">
      {#if creator !== content.name}
        <p>{$_("credits.customized_by")} {content.name}</p>
      {/if}
      <p>
        {$_("credits.build_by")}
        <LogoGithub style="margin-bottom: -0.2rem;" />
        <a href="https://github.com/despokd" target="_blank">{creator}</a>
      </p>
    </Column>
  </Row>
</Grid>

<style>
  p {
    font-size: var(--cds-body-compact-01-font-size);
    padding-bottom: var(--cds-spacing-01);
    text-align: right;
  }
</style>
