/*
 * Eco Sphere – Inner Page FAQ, the FAQ section of the Inner Page the user pasted on 2026-12-01:
 *
 *   section.padding-top-bottom[.bg-color] > .container > .mb-5 (h2 + intro)
 *     + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 */
CLC.registry.defineTemplate("ecosphereasia-com-my", "inner-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections), 0).join("\n"),
);
