/*
 * Quick Knock Pest Control – Inner Page FAQ, the FAQ section of
 * ~/abit/pestcontrolbd quick knock/service/commercial-pest-control.html:
 *
 *   section.common-sec > .container > h2.mb-4 + intro + .accordion#accordionExample > .card
 */
CLC.registry.defineTemplate("pestcontrolbd-com", "inner-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
