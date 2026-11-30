/*
 * Dr. Salahuddin – Blog Page FAQ, the FAQ section of the Blog Page DOM pasted
 * on 2026-11-30:
 *
 *   <section> > .mb-5 (h2.common-heading + intro) + .accordion-box > .accordion#accordionExample
 *     > .card[.bn-font] > .card-header#faq-N > h3 > button.btn.btn-link[.collapsed]
 *       + #collapseN.collapse[.show] > .card-body > p
 */
CLC.registry.defineTemplate("drsalahuddin-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
