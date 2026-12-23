<script>
  import { headElements } from "../services/head.js";

  /** @type {{ page: import("../services/head.js").Page }} */
  let { page } = $props();
</script>

<svelte:head>
  <title>{page.title}</title>
  {#each headElements(page) as { tag, attributes, text } (JSON.stringify(attributes))}
    {#if text}
      <svelte:element this={tag} {...attributes}>{text}</svelte:element>
    {:else}
      <svelte:element this={tag} {...attributes} />
    {/if}
  {/each}
</svelte:head>
