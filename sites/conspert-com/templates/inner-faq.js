/*
 * Conspert – Inner Page FAQ, the FAQ section of ~/abit/Conspert/service/house-renovation.html:
 *
 *   section.padding-top-bottom.bg-blue > .container > h2 + intro
 *     + .accordion.mt-5#accordionExample > .card[.bn-font] (faq-1 / collapse1 …)
 */
CLC.registry.defineTemplate("conspert-com", "inner-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections), 0).join("\n"),
);
