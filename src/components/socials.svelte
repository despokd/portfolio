<script>
  import content from "../content.json";
  import config from "../config.js";
  import ContactButton from "./contactButton.svelte";
  import Social from "./social.svelte";

  let { cta = false, small = false } = $props();

  // the site itself is listed in Directus' Links too
  const socials = content.socials.filter(
    (social) => new URL(social.url).host !== window.location.host
  );
</script>

{#if !small}
  <small class="show-on-print">
    <ul class="print-contact">
      <li><a href={"mailto:" + config.email}>{config.email}</a></li>
      <li>- <a href={window.location.href}>{window.location.origin}</a></li>
      {#each socials as social}
        <li>- <a href={social.url}>{social.name}</a></li>
      {/each}
    </ul>
  </small>
{/if}

<div class="socials">
  {#if cta}
    <ContactButton {small} />
  {/if}

  {#each socials as social}
    <Social {social} {small} />
  {/each}
</div>
