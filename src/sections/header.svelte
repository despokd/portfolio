<script>
  import config from "../config.js";
  import { _ } from "svelte-i18n";
  import {
    Header,
    HeaderNav,
    HeaderNavItem,
    HeaderUtilities,
    HeaderAction,
    HeaderGlobalAction,
    SideNav,
    SideNavItems,
    SideNavLink,
    SkipToContent,
  } from "carbon-components-svelte";
  import Translate from "carbon-icons-svelte/lib/Translate.svelte";
  import Printer from "carbon-icons-svelte/lib/Printer.svelte";
  import LocaleSwitcher from "../components/localSwitcher.svelte";

  let isSideNavOpen = $state(false);
  let isOpen = $state(false);

  const nav = $derived([
    { title: $_("cv.title"), path: "/#cv" },
    { title: $_("aboutMe.title"), path: "/#aboutMe" },
    { title: $_("skills.title"), path: "/#skills" },
    { title: $_("projects.title"), path: "/#projects" },
    { title: $_("snippets.title"), path: "/snippets" },
  ]);
</script>

<Header
  persistentHamburgerMenu={true}
  href="/"
  companyName={config.shortName}
  platformName={$_("app.title")}
  bind:isSideNavOpen
>
  {#snippet skipToContent()}
    <SkipToContent />
  {/snippet}

  <HeaderNav>
    {#each nav as navItem}
      <HeaderNavItem href={navItem.path} text={navItem.title} />
    {/each}
  </HeaderNav>
  <HeaderUtilities>
    <HeaderGlobalAction
      icon={Printer}
      aria-label="Print"
      onclick={() => window.print()}
    />
    <HeaderAction icon={Translate} bind:isOpen aria-label="Language">
      <LocaleSwitcher />
    </HeaderAction>
  </HeaderUtilities>
</Header>

<SideNav bind:isOpen={isSideNavOpen}>
  <SideNavItems>
    {#each nav as navItem}
      <SideNavLink href={navItem.path} text={navItem.title} />
    {/each}
  </SideNavItems>
</SideNav>
