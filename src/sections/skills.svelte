<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { localString } from "../services/i18n";
  import { Grid, Row, Column, Tag } from "carbon-components-svelte";
  import Section from "../components/section.svelte";

  const groups = $derived(
    [
      { key: "highlighted", highlighted: true },
      { key: "other", highlighted: false },
    ]
      .map((group) => ({
        ...group,
        skills: content.skills
          .filter((skill) => skill.highlighted === group.highlighted)
          .map((skill) => skill.name[$localString])
          .sort((a, b) => a.localeCompare(b, $localString)),
      }))
      .filter((group) => group.skills.length > 0)
  );
</script>

<Section id="skills" title={$_("skills.title")}>
  <Grid>
    {#each groups as group, index}
      <Row class={group.highlighted ? undefined : "hide-on-print"}>
        <Column sm={4}>
          <h3 class={{ first: index === 0 }}>{$_(`skills.${group.key}`)}</h3>
          <div class="tags">
            {#each group.skills as skill}
              <Tag type={group.highlighted ? "blue" : "cool-gray"}>{skill}</Tag>
            {/each}
          </div>
        </Column>
      </Row>
    {/each}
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

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--cds-spacing-03);
  }
  .tags :global(.bx--tag) {
    margin: 0;
  }
</style>
