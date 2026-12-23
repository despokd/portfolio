<script>
  import content from "../content.json";
  import { _ } from "svelte-i18n";
  import { Grid, Row, Column } from "carbon-components-svelte";
  import Socials from "../components/socials.svelte";
  import LegalText from "../components/legalText.svelte";
  import { localString } from "../services/i18n";

  const isMobile = window.innerWidth <= 671;
</script>

<footer>
  <Grid>
    <Row>
      <Column sm={4} md={8} lg={12}>
        <Socials cta small />
      </Column>
      <Column sm={4} md={8} lg={4} class={!isMobile ? "text-right" : ""}>
        <LegalText title={$_("imprint.title")} html={content.imprint[$localString]} />
        <LegalText title={$_("privacy.title")} html={content.privacyPolicy[$localString]} />
      </Column>
    </Row>
  </Grid>
</footer>

<style>
  footer {
    padding: var(--cds-spacing-04) 0;
  }
</style>
