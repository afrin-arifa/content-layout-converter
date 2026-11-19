/*
 * Property Chai – Inner Page FAQ: the FAQ section of the Inner Page DOM
 * (section.padding-top-bottom > .container > .mb-5 (h2 + intro) + .accordion
 * > .faq-box[lang="bn"] > h3.faq-title[.open] + .faq-body[.active]).
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open
 */
CLC.registry.defineTemplate("propertychai-com", "inner-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.inner.faqSection(site, faq, site.innerPage.faq.styleIndex).join("\n") : "";
});
