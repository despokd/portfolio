<script>
  import "carbon-components-svelte/css/all.css";
  import content from "./content.json";
  import config from "./config.js";
  import { setupI18n, isLocaleLoaded } from "./services/i18n";
  import { Loading } from "carbon-components-svelte";
  import Header from "./sections/header.svelte";
  import { Router, Route } from "svelte-routing";
  import Home from "./pages/Home.svelte";

  // load the default language once at startup
  setupI18n();

  // setup web manifest
  const dynamicManifest = {
    name: content.name,
    short_name: config.shortName,
    description: "Portfolio of " + content.name,
    start_url: window.location.origin,
    scope: window.location.origin,
    icons: [
      {
        src: "/icon/android-chrome-192x192.png?v=2",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon/android-chrome-512x512.png?v=2",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    theme_color: "#161616",
    background_color: "#161616",
    display: "standalone",
  };
  const stringManifest = JSON.stringify(dynamicManifest);
  const blob = new Blob([stringManifest], { type: "application/json" });
  const manifestURL = URL.createObjectURL(blob);
  document.querySelector("#webmanifest").setAttribute("href", manifestURL);
</script>

<svelte:head>
  <title>{content.name}</title>
  <meta name="author" content={content.name} />
  <meta name="description" content="Portfolio page for {content.name}" />

  <meta property="og:title" content={content.name} />
  <meta property="og:description" content="Portfolio page for {content.name}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={window.location.href} />
  <meta property="og:image" content="img/social.jpg" />

  <meta name="twitter:card" content="summary" />
  <meta name="twitter:creator" content={content.name} />
  <meta name="twitter:title" content={content.name} />
  <meta name="twitter:description" content="Portfolio page for {content.name}" />
  <meta name="twitter:image" content="img/social.jpg" />
</svelte:head>

<Router>
  {#if $isLocaleLoaded}
    <Header />
    <main>
      <Route path="/"><Home /></Route>
    </main>
  {:else}
    <main><Loading /></main>
  {/if}
</Router>

<style>
  main {
    padding-top: var(--cds-spacing-10);
  }
</style>
