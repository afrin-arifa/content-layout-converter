/*
 * Dr. Tariq Akhtar Khan – Blog Page FAQ, the FAQ section of the Blog Page DOM
 * pasted on 2026-11-30:
 *
 *   <section> > div.mb-4 (h2 + intro) + .accordion#accordionExample > .card[.bn-font]
 *     > .card-header#headingOne > div.mb-0.headingOne > h3 > button.btn.btn-link[.collapsed]
 *     + #collapseOne.collapse[.show] > .card-body
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .card each; the first is open; a Bangla question
 *                      gets "card bn-font" (as in the DOM)
 */
CLC.registry.defineTemplate("drtariqakhtarkhan-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
