<script>
  import { onMount } from "svelte";
  import content from "../content.json";
  import { localString } from "../services/i18n";
  import { homePage } from "../services/head.js";
  import { Grid, Row, Column } from "carbon-components-svelte";

  import Hero from "../sections/hero.svelte";
  import Skills from "../sections/skills.svelte";
  import CV from "../sections/cv.svelte";
  import AboutMe from "../sections/aboutMe.svelte";
  import Projects from "../sections/projects.svelte";
  import Snippets from "../sections/snippets.svelte";
  import Links from "../sections/links.svelte";
  import Footer from "../sections/footer.svelte";
  import Credits from "../components/credits.svelte";
  import Meta from "../components/meta.svelte";

  // the browser looks for the anchor before the app has rendered, so links
  // like /#cv from another page need a second try
  onMount(() => {
    const id = window.location.hash.slice(1);
    // after svelte-routing has reset the scroll position
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView());
  });
</script>

<Meta page={homePage(content, $localString)} />
<Hero />
<Grid style="padding: 0;">
  <Row>
    <Column sm={4} md={5}><CV /></Column>
    <Column><AboutMe /></Column>
  </Row>
</Grid>
<Skills />
<Projects />
<Snippets />
<Links />
<Footer />
<Credits />
