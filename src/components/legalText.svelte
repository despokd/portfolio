<script>
  import { Button, Modal } from "carbon-components-svelte";

  /** @type {{ title: string, html: string }} `html` is rich text from Directus */
  let { title, html } = $props();

  let open = $state(false);
</script>

<Button size="small" kind="tertiary" onclick={() => (open = true)}>{title}</Button>

<Modal passiveModal bind:open modalHeading={title}>
  <div class="text">{@html html}</div>
</Modal>

<style>
  .text :global {
    h2,
    h3 {
      margin: var(--cds-spacing-05) 0 var(--cds-spacing-03);
    }
    h2 {
      font-size: var(--cds-heading-03-font-size);
    }
    h3 {
      font-size: var(--cds-heading-02-font-size);
    }

    p,
    ul {
      margin-bottom: var(--cds-spacing-04);
      padding-bottom: 0;
    }

    /* Carbon's reset removes list markers */
    ul {
      padding-left: var(--cds-spacing-06);
      list-style: disc;
    }
  }
</style>
