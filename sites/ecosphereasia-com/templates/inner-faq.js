/*
 * Eco Sphere – Inner Page FAQ, the FAQ section of
 * ~/abit/Eco Sphere/services/assurance-and-verification.html:
 *
 *   section.padding-top-bottom > .container > .col-lg-11.text-center.mx-auto.mb-5 (h2 + intro)
 *     + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 */
CLC.registry.defineTemplate("ecosphereasia-com", "inner-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections), 1).join("\n"),
);
