<script>
  import { Row, Column, Tile } from "carbon-components-svelte";
  import { localHref } from "../services/i18n";
  import SnippetMeta from "./snippetMeta.svelte";

  /** @type {{ snippets: typeof import("../content.json").snippets }} */
  let { snippets } = $props();
</script>

<Row>
  {#each snippets as snippet (snippet.slug)}
    <Column sm={4} md={4} lg={4} class="project">
      <a href={localHref(`/snippets/${snippet.slug}`)}>
        <Tile style="height: 100%;">
          <article>
            <h3>{snippet.title}</h3>
            <SnippetMeta {snippet} />
          </article>
        </Tile>
      </a>
    </Column>
  {/each}
</Row>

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
</style>
