/*
 * Hajj with Aysha – Blog Page FAQ, using the site's Inner Page FAQ markup.
 */
CLC.registry.defineTemplate("hajjwithaysha-com", "blog-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
