/*
 * Hajj with Aysha – Inner Page FAQ, the FAQ section of ~/abit/hajj-with-aysha/umrah/umrah.html:
 *
 *   section.padding-top-bottom.shape-bg > .container > .col-lg-11.text-center.mx-auto.mb-5
 *     (h2.theme-head-II + intro) + .accordion > .faq-box[lang="bn"] > h3.faq-title + .faq-body > p
 */
CLC.registry.defineTemplate("hajjwithaysha-com", "inner-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
