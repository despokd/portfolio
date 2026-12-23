<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { Button, Grid, Row, Column } from "carbon-components-svelte";
  import ArrowLeft from "carbon-icons-svelte/lib/ArrowLeft.svelte";
  import { localHref, localString } from "../services/i18n";
  import { notFoundPage, snippetPage } from "../services/head.js";
  import Meta from "../components/meta.svelte";
  import SnippetMeta from "../components/snippetMeta.svelte";
  import Footer from "../sections/footer.svelte";

  /** @type {{ slug: string }} */
  let { slug } = $props();

  const snippet = $derived(content.snippets.find((s) => s.slug === slug));
  const page = $derived(
    snippet
      ? snippetPage(content, snippet, $localString)
      : notFoundPage(content, $localString, $_("snippets.not_found"))
  );
</script>

<Meta {page} />

<Grid>
  <Row>
    <Column sm={4} md={8} lg={12}>
      <div class="back hide-on-print">
        <Button href={localHref("/snippets")} kind="tertiary" size="small" icon={ArrowLeft}>
          {$_("snippets.all")}
        </Button>
      </div>
      {#if snippet}
        <article lang="en">
          <h1>{snippet.title}</h1>
          <SnippetMeta {snippet} />
          <div class="post">{@html snippet.html}</div>
        </article>
      {:else}
        <h1>404</h1>
        <p>{$_("snippets.not_found")}</p>
      {/if}
    </Column>
  </Row>
</Grid>
<Footer />

<style>
  .back {
    margin: var(--cds-spacing-06) 0;
  }
  /* Carbon puts button icons last; a back arrow belongs in front */
  .back :global(.bx--btn) {
    padding-inline: 3rem 1rem;
  }
  .back :global(.bx--btn__icon) {
    inset-inline: 1rem auto;
  }

  h1 {
    margin-bottom: var(--cds-spacing-04);
    overflow-wrap: anywhere;
  }

  .post {
    margin: var(--cds-spacing-07) 0;
    font-size: var(--cds-body-02-font-size);
    line-height: var(--cds-body-02-line-height);
  }

  .post :global {
    h2,
    h3 {
      margin: var(--cds-spacing-07) 0 var(--cds-spacing-04);
    }

    p,
    li {
      font-size: inherit;
      line-height: inherit;
    }

    /* Carbon's reset removes list markers */
    ul,
    ol {
      margin: 0 0 var(--cds-spacing-05);
      padding-left: var(--cds-spacing-06);
    }
    ul {
      list-style: disc;
    }
    ol {
      list-style: decimal;
    }

    img {
      display: block;
      max-width: 100%;
      height: auto;
      margin: var(--cds-spacing-04) 0;
    }

    code {
      padding: 0 var(--cds-spacing-02);
      background: var(--cds-layer-01);
      font-family: var(--cds-code-01-font-family);
      font-size: 0.875em;
      overflow-wrap: anywhere;
    }

    pre {
      margin: 0 0 var(--cds-spacing-06);
      padding: var(--cds-spacing-05);
      overflow-x: auto;
      background: var(--cds-layer-01);
      line-height: 1.5;
      tab-size: 4;
    }
    pre code {
      padding: 0;
      background: none;
      overflow-wrap: normal;
    }

    .hljs-comment,
    .hljs-quote,
    .hljs-meta {
      color: var(--cds-text-secondary);
    }
    .hljs-keyword,
    .hljs-selector-tag,
    .hljs-name,
    .hljs-literal,
    .hljs-type {
      color: var(--cds-link-primary);
    }
    .hljs-string,
    .hljs-regexp {
      color: var(--snippet-string);
    }
    .hljs-attr,
    .hljs-attribute,
    .hljs-number,
    .hljs-variable,
    .hljs-title,
    .hljs-selector-class,
    .hljs-selector-id,
    .hljs-selector-pseudo {
      color: var(--snippet-name);
    }
  }

  /* Carbon has no syntax tokens: green and purple of its palette */
  .post {
    --snippet-string: #0e6027;
    --snippet-name: #6929c4;
  }
  @media (prefers-color-scheme: dark) {
    .post {
      --snippet-string: #42be65;
      --snippet-name: #be95ff;
    }
  }
</style>
