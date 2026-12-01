/*
 * Eco Sphere (ecosphereasia.com) – Inner Page FAQ, the FAQ section of its Inner Page DOM:
 *
 *   section.padding-top-bottom.bg-color > .container > .mb-5 (h2 + intro)
 *     + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 */
CLC.registry.defineTemplate("ecosphereasia-com", "inner-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
