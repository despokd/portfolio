<script>
  import data from "../data.json";
  import { _ } from "svelte-i18n";
  import { Button } from "carbon-components-svelte";
  import Email from "carbon-icons-svelte/lib/Email.svelte";

  let { small = false } = $props();
</script>

<Button
  class="cta"
  size={small ? "small" : undefined}
  href="mailto:{data.contact.email}"
  icon={Email}>{$_("socials.contact_me")}</Button
>
