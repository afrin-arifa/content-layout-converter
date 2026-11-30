/*
 * Rongin Interior – Inner Page FAQ, the FAQ section of
 * ~/abit/Rongin Interior/hospitality/waiting-room.html:
 *
 *   section.padding-top-bottom.bg-light > .container > h2.theme-heading.mb-5
 *     + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 */
CLC.registry.defineTemplate("rongininterior-com", "inner-faq", (content, { site, helpers }) =>
  helpers.faqSection(site, CLC.faqSections.faqFromSections(content.sections), 1).join("\n"),
);
