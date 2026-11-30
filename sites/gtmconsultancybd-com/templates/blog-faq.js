/*
 * GTM Consultancy – Blog Page FAQ, the FAQ section of the Blog Page DOM pasted
 * on 2026-11-30:
 *
 *   <section> > h2.theme-heading + intro + .accordion.mt-5 > .faq-box[lang="bn"]
 *     > h3.faq-title[.open] + .faq-body[.active] > p
 */
CLC.registry.defineTemplate("gtmconsultancybd-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
