/*
 * N Biswas Group – Inner Page FAQ, the FAQ section of the Inner Page source:
 *
 *   section.common-sec > .container > h2.common-heading + intro
 *     + #accordionExample.accordion.mt-5 > .card[.bn-font] (headingOne / collapseOne …)
 */
CLC.registry.defineTemplate("nbiswasgroup-com", "inner-faq", (content, { site, helpers }) =>
  helpers.inner.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
