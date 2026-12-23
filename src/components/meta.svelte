<script>
  import content from "../content.json";

  /** @type {{ title?: string, type?: string }} */
  let { title = "", type = "website" } = $props();

  const fullTitle = $derived(
    title ? `${title} – ${content.name}` : content.name
  );
  const description = $derived(title || `Portfolio page for ${content.name}`);
  const { origin, pathname } = window.location;
  const image = `${origin}/img/social.jpg`;
</script>

<svelte:head>
  <title>{fullTitle}</title>
  <meta name="author" content={content.name} />
  <meta name="description" content={description} />

  <meta property="og:title" content={fullTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:type" content={type} />
  <meta property="og:url" content={origin + pathname} />
  <meta property="og:image" content={image} />

  <meta name="twitter:card" content="summary" />
  <meta name="twitter:creator" content={content.name} />
  <meta name="twitter:title" content={fullTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={image} />
</svelte:head>
