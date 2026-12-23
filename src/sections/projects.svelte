<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { localString } from "../services/i18n";
  import { Grid, Row, Column, Tile } from "carbon-components-svelte";
  import Section from "../components/section.svelte";
</script>

<Section id="projects" title={$_("projects.title")}>
  <Grid>
    <Row>
      {#each content.projects as project (project.url)}
        <Column sm={4} md={4} lg={4} class="project">
          <a href={project.url} target="_blank" rel="noopener">
            <Tile style="height: 100%;">
              <article>
                <h3>{project.name[$localString]}</h3>
                {#if project.description[$localString]}
                  <p>{project.description[$localString]}</p>
                {/if}
                <p class="meta">
                  {#if project.year}
                    <time datetime={String(project.year)}>{project.year}</time>
                  {/if}
                  {#each project.tags as tag}
                    <span class={{ highlighted: tag.highlighted }}>{tag.name[$localString]}</span>
                  {/each}
                </p>
              </article>
            </Tile>
          </a>
        </Column>
      {/each}
    </Row>
  </Grid>
</Section>

<style>
  a {
    text-decoration: none;
  }

  h3 {
    margin-bottom: var(--cds-spacing-03);
    font-size: var(--cds-heading-compact-02-font-size);
    text-decoration: underline;
    text-decoration-color: var(--cds-link-inverse);
    overflow-wrap: anywhere;
  }

  p {
    padding: 0;
    margin-bottom: var(--cds-spacing-03);
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--cds-spacing-04);
    margin-bottom: 0;
    color: var(--cds-text-secondary);
    font-size: var(--cds-body-compact-01-font-size);
  }

  .highlighted {
    color: var(--cds-text-primary);
    font-weight: 700;
  }
</style>
