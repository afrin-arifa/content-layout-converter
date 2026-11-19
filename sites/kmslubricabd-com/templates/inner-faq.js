/*
 * KMS Lubrica – Inner Page FAQ: the FAQ section of the Inner Page DOM
 * (section.padding-top-bottom.faq-bg > .container > .col-lg-11.text-center.mx-auto.mb-5
 * (h2.theme-heading + intro) + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]).
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open
 */
CLC.registry.defineTemplate("kmslubricabd-com", "inner-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.inner.faqSection(site, faq).join("\n") : "";
});
