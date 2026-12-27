<script>
  import content from "../content.json";
  import links from "../link-previews.json";
  import { _ } from "svelte-i18n";
  import { Grid, Row, Column, Tile } from "carbon-components-svelte";
  import LinkIcon from "carbon-icons-svelte/lib/Link.svelte";
  import { localString } from "../services/i18n";
  import { linksPage } from "../services/head.js";
  import Meta from "../components/meta.svelte";
  import Footer from "../sections/footer.svelte";

  const page = $derived(
    linksPage(content, links, $localString, {
      title: $_("links.title"),
      description: $_("links.description"),
    })
  );
</script>

<Meta {page} />

<Grid>
  <h1>{$_("links.title")}</h1>
  <Row>
    {#each links as link (link.url)}
      <Column sm={4} md={4} lg={4} class="project">
        <a href={link.url} target="_blank" rel="noopener">
          <Tile style="height: 100%;">
            <article>
              <div class="image">
                {#if link.image}
                  <img src={link.image} alt="" loading="lazy" />
                {:else}
                  <LinkIcon size={32} />
                {/if}
              </div>
              {#if link.note}
                <p class="note">{link.note}</p>
              {/if}
              <h2>{link.title}</h2>
              {#if link.description}
                <p class="description">{link.description}</p>
              {/if}
              {#if link.title !== link.hostname}
                <p class="host">{link.hostname}</p>
              {/if}
            </article>
          </Tile>
        </a>
      </Column>
    {/each}
  </Row>
</Grid>
<Footer />

<style>
  h1 {
    margin: var(--cds-spacing-07) 0 var(--cds-spacing-06);
  }

  a {
    text-decoration: none;
  }

  .image {
    display: grid;
    place-items: center;
    aspect-ratio: 16 / 9;
    margin-bottom: var(--cds-spacing-04);
    overflow: hidden;
    background: var(--cds-layer-02);
    color: var(--cds-text-secondary);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  h2 {
    margin-bottom: var(--cds-spacing-03);
    font-size: var(--cds-heading-compact-02-font-size);
    font-weight: 600;
    line-height: 1.375;
    text-decoration: underline;
    text-decoration-color: var(--cds-link-inverse);
    overflow-wrap: anywhere;
  }

  p {
    padding: 0;
    font-size: var(--cds-body-compact-01-font-size);
  }

  .description {
    display: -webkit-box;
    margin-bottom: var(--cds-spacing-03);
    overflow: hidden;
    overflow-wrap: anywhere;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
  }

  .note {
    margin-bottom: var(--cds-spacing-02);
    font-weight: 700;
  }

  .host {
    color: var(--cds-text-secondary);
  }
</style>
