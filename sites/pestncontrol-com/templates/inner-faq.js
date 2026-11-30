/*
 * Pest N Control – Inner Page FAQ, the FAQ section of ~/abit/pestncontrol/service/bedbug.html:
 *
 *   section.padding-top-bottom > .container > .col-lg-11.text-center.mx-auto.mb-5
 *     (h2.f-40 + intro) + .accordion > .faq-box[.bn-font] > h3.faq-title + .faq-body > p
 */
CLC.registry.defineTemplate("pestncontrol-com", "inner-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections), 1).join("\n"),
);
