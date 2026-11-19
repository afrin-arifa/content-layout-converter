/*
 * CSRM – Inner Page FAQ, the FAQ embedded in the supplied CSRM Inner Page DOM:
 *
 *   section.padding-top-bottom.dark-bg > .container
 *     > .col-lg-11.text-center.mx-auto.mb-5 (h2.theme-heading + intro)
 *     + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 *
 *   first heading   -> the FAQ heading + its paragraphs as intro
 *   later headings  -> one .faq-box each (plain faq-box, Bangla questions too)
 */
CLC.registry.defineTemplate("csrm-com-bd", "inner-faq", (content, { site, helpers: h }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? h.faqSection(site, faq).join("\n") : "";
});
