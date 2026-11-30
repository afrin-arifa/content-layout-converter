/*
 * Dr. Salahuddin – Inner Page FAQ, the FAQ section of the Inner Page DOM
 * pasted on 2026-11-30:
 *
 *   section.padding-top-bottom.bg-green > .container > .mb-4 > h2.common-heading
 *     + .accordion-box > .accordion#accordionExample > .card > .card-header#faq-N
 *       > h3 > button + #collapseN.collapse[.show] > .card-body (bare answer)
 *     + ##Disclaimer-en##
 */
CLC.registry.defineTemplate("drsalahuddin-com", "inner-faq", (content, { site, helpers }) =>
  helpers.inner.faqSection(site, CLC.faqSections.faqFromSections(content.sections), "bg-green").join("\n"),
);
