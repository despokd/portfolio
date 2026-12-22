<script>
  import { Button } from "carbon-components-svelte";
  import Link from "carbon-icons-svelte/lib/Link.svelte";
  import LogoXing from "carbon-icons-svelte/lib/LogoXing.svelte";
  import LogoLinkedin from "carbon-icons-svelte/lib/LogoLinkedin.svelte";
  import LogoGithub from "carbon-icons-svelte/lib/LogoGithub.svelte";
  import Fork from "carbon-icons-svelte/lib/Fork.svelte";

  /** @type {{ social: { name: string, url: string }, small?: boolean }} */
  let { social, small = false } = $props();

  const icons = {
    Xing: LogoXing,
    LinkedIn: LogoLinkedin,
    GitHub: LogoGithub,
    GitLab: Fork,
  };

  const icon = $derived(icons[social.name] ?? Link);
</script>

<Button
  href={social.url}
  target="_blank"
  kind="tertiary"
  size={small ? "small" : undefined}
  {icon}
  iconDescription={social.name}
/>
