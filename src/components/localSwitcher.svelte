<script>
  import { localString, setupI18n } from "../services/i18n";
  import {
    Form,
    FormGroup,
    RadioButtonGroup,
    RadioButton,
  } from "carbon-components-svelte";

  let value = $state($localString);

  // TODO improve this, by move this to i18n and bind to locals
  const langs = [
    { title: "English", value: "en" },
    { title: "Deutsch", value: "de" },
  ];

  /** @param {string} locale */
  function switchLocale(locale) {
    if (locale === value) return;
    value = locale;
    setupI18n({ withLocale: locale });
  }
</script>

<Form style="padding: var(--cds-spacing-04);">
  <FormGroup legendText="Select language">
    <RadioButtonGroup
      orientation="vertical"
      name="select-language"
      bind:selected={() => value, switchLocale}
    >
      {#each langs as lang}
        <RadioButton labelText={lang.title} value={lang.value} />
      {/each}
    </RadioButtonGroup>
  </FormGroup>
</Form>
