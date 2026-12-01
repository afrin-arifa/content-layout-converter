/*
 * Eco Sphere – Blog Page FAQ, the FAQ section of the Blog Page the user pasted on 2026-12-01:
 *
 *   <section> > .mb-5 (h2 + intro) + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 */
CLC.registry.defineTemplate("ecosphereasia-com-my", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.externalLinks(helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n")),
);
