<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { localString } from "../services/i18n";
  import { Grid, Row, Column } from "carbon-components-svelte";
  import Section from "../components/section.svelte";
  import Socials from "../components/socials.svelte";

  const isMobile = window.innerWidth <= 671;
  const about = $derived(content.about[$localString] ?? "");
  const about_short = $derived(content.about_short[$localString] ?? "");
</script>

<Section id={$_("hero.title")}>
  <Grid>
    <Row>
      <Column sm={4} md={0}>
        <img class="portrait" src="img/profile.jpg" alt={content.name} />
      </Column>
      <Column class="align-center" padding md={6} lg={10}>
        <h1>{content.name}</h1>
        <h2 class="slogan">{content.slogan[$localString]}</h2>
        <div class="description rich-text">
          {#if isMobile}<p>{about_short}</p>{:else}{@html about}{/if}
        </div>
        <Socials cta />
      </Column>
      <Column sm={0} md={2} lg={{ span: 4, offset: 2 }}>
        <img
          class="portrait img-responsive"
          src="img/portrait.jpg"
          alt={content.name}
        />
      </Column>
    </Row>
  </Grid>
</Section>

<style>
  .portrait {
    box-shadow: 8px 10px 0px 0px var(--cds-interactive);
  }
  .slogan {
    margin-bottom: var(--cds-spacing-04);
  }

  .description {
    margin-bottom: var(--cds-spacing-02);
  }

  @media (max-width: 671px) {
    .portrait {
      max-width: 128px;
    }

    h1 {
      font-size: 2rem;
    }

    h2 {
      font-size: 1.85rem;
    }
  }
</style>
