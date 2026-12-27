<script>
  import "carbon-components-svelte/css/all.css";
  import content from "./content.json";
  import config from "./config.js";
  import { localHref, pageLocale, setupI18n, isLocaleLoaded } from "./services/i18n";
  import { Loading } from "carbon-components-svelte";
  import Header from "./sections/header.svelte";
  import { Router, Route } from "svelte-routing";
  import Home from "./pages/Home.svelte";
  import Snippets from "./pages/Snippets.svelte";
  import Snippet from "./pages/Snippet.svelte";
  import Links from "./pages/Links.svelte";
  import NotFound from "./pages/NotFound.svelte";

  setupI18n();

  // the static copy of the page is only for clients without JavaScript; from
  // here on the components provide the content and the <head> elements
  document
    .querySelectorAll("#static-page, head [data-static]")
    .forEach((element) => element.remove());

  // differs from the static HTML if the server fell back to another page
  document.documentElement.lang = pageLocale;

  // setup web manifest
  const dynamicManifest = {
    name: content.name,
    short_name: config.shortName,
    description: "Portfolio of " + content.name,
    start_url: window.location.origin + localHref("/"),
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

<Router basepath={localHref("/")}>
  {#if $isLocaleLoaded}
    <Header />
    <main>
      <Route path="/"><Home /></Route>
      <Route path="/snippets"><Snippets /></Route>
      <Route path="/snippets/:slug">
        {#snippet children({ params })}
          <Snippet slug={params.slug} />
        {/snippet}
      </Route>
      <Route path="/links"><Links /></Route>
      <Route><NotFound /></Route>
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
