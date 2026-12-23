<script>
  import config from "../config.js";
  import { _ } from "svelte-i18n";
  import dateFormat from "dateformat";
  import {
    Grid,
    Row,
    Column,
    SkeletonPlaceholder,
    Tile,
  } from "carbon-components-svelte";
  import Axios from "axios";
  import Section from "../components/section.svelte";

  // get projects from RSS
  let feed = $state({
    title: config.projectsFeed,
    href: config.projectsFeed,
    icon: {
      src: "",
      alt: "Source of projects",
    },
  });

  let items = $state([]);
  let isLoading = $state(true);
  let isError = $state(false);

  Axios.get(config.projectsFeed, {
    responseType: "document",
  })
    .then((response) => {
      // success
      // format data
      const xmlFeed = response.data.children[0].children[0];
      getFeed(xmlFeed);
      items = [...xmlFeed.getElementsByTagName("item")].map(getItem);
    })
    .catch((err) => {
      // error
      console.error(err);
      isError = true;
    })
    .finally(() => {
      // always executed
      isLoading = false;
    });

  /**
   * Set feed properties from RSS XML
   * @param xmlFeed
   */
  function getFeed(xmlFeed) {
    feed.title = xmlFeed.getElementsByTagName("title")[0].textContent;
    feed.href = xmlFeed.getElementsByTagName("link")[0].textContent;
    feed.icon.src = xmlFeed
      .getElementsByTagName("image")[0]
      .getElementsByTagName("url")[0].textContent;
    feed.icon.alt = xmlFeed
      .getElementsByTagName("image")[0]
      .getElementsByTagName("title")[0].textContent;
  }

  /**
   * Convert XML RSS item to JS object
   * @param xmlItem
   */
  function getItem(xmlItem) {
    const item = {
      title: "",
      description: "",
      url: "",
      tags: [],
      date: null,
    };

    item.title = xmlItem.getElementsByTagName("title")[0].textContent;
    item.url = xmlItem.getElementsByTagName("link")[0].textContent;
    item.description = xmlItem.getElementsByTagName(
      "description"
    )[0].textContent;
    [...xmlItem.getElementsByTagName("category")].forEach((elem) => {
      item.tags.push(elem.textContent);
    });
    item.date = new Date(
      xmlItem.getElementsByTagName("pubDate")[0].textContent
    );

    return item;
  }
</script>

<Section id="projects" title={$_("projects.title")}>
  <Grid>
    <Row>
      <Column
        sm={4}
        class="hide-on-print"
        style="margin-top: -0.6rem; margin-bottom: var(--cds-spacing-04);"
      >
        {$_("projects.posted_on")}
        <a href={feed.href} target="_blank">
          {#if feed.icon.src}<img
              class="favicon"
              src={feed.icon.src}
              alt={feed.icon.alt}
            />&nbsp;{/if}
          {feed.title}</a
        >
      </Column>
      {#if isLoading}
        <Column sm={4} md={4} lg={4} class="project">
          <SkeletonPlaceholder style="width: 100%;" />
        </Column>
        <Column sm={4} md={4} lg={4} class="project">
          <SkeletonPlaceholder style="width: 100%;" />
        </Column>
        <Column sm={4} md={4} lg={4} class="project">
          <SkeletonPlaceholder style="width: 100%;" />
        </Column>
        <Column sm={4} md={4} lg={4} class="project">
          <SkeletonPlaceholder style="width: 100%;" />
        </Column>
      {:else if isError}
        <Column>{$_("projects.error")}</Column>
      {:else if items.length == 0}
        <Column>{$_("projects.coming_soon")}</Column>
      {:else}
        {#each items as item}
          <Column sm={4} md={4} lg={4} class="project">
            <a href={item.url} target="_blank">
              <Tile style="height: 100%;">
                <article>
                  <header>
                    <h3>{item.title}</h3>
                  </header>
                  <p>{item.description}</p>
                  <footer>
                    <p>
                      {#if item.date}
                        <time datetime={item.date.toISOString()} class="tag">
                          {dateFormat(item.date, "yyyy")}
                        </time>
                      {/if}
                      {#each item.tags as tag, index}
                        {#if index > 0} ,{/if}<span class="tag">{tag}</span>
                      {/each}
                    </p>
                  </footer>
                </article>
              </Tile>
            </a>
          </Column>
        {/each}
      {/if}
    </Row>
  </Grid>
</Section>

<style>
  a {
    text-decoration: none;
  }
  h3 {
    font-size: var(--cds-heading-compact-02-font-size);
    text-decoration: underline;
    text-decoration-color: var(--cds-link-inverse);
  }

  h3,
  p {
    margin-bottom: var(--cds-spacing-01);
  }

  footer p {
    padding: 0;
  }

  .favicon {
    max-height: var(--cds-icon-size-02);
    max-width: var(--cds-icon-size-02);
    margin-bottom: -0.3rem;
  }

  .tag {
    color: var(--cds-text-secondary);
    font-size: var(--cds-body-compact-01-font-size);
    margin: var(--cds-spacing-01);
    word-break: break-all;

    text-decoration: none;
  }
</style>
