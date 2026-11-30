/*
 * GTM Consultancy – Inner Page FAQ, the FAQ section of the Inner Page DOM
 * pasted on 2026-11-30:
 *
 *   section.padding-top-bottom > .container > .col-lg-11.text-center.mx-auto.mb-5
 *     (h2.theme-heading + intro) + .accordion > .faq-box[lang="bn"]
 *     > h3.faq-title[.open] + .faq-body[.active] > p
 */
CLC.registry.defineTemplate("gtmconsultancybd-com", "inner-faq", (content, { site, helpers }) =>
  helpers.inner.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
