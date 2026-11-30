/*
 * N Biswas Group – Blog Page FAQ, the FAQ section of the Blog Page source:
 *
 *   <section> > h2.common-heading + intro + #accordionExample.accordion > .card[.bn-font]
 */
CLC.registry.defineTemplate("nbiswasgroup-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
