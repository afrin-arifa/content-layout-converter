/*
 * FR Hajj Umrah – Inner Page FAQ: the FAQ <section> of the supplied Inner
 * Page DOM, with the shared FAQ renderer (innerPage.faq):
 *
 *   section.padding-top-bottom > .container > .col-lg-11.text-center.mx-auto.mb-5
 *     > h2.theme-heading + .accordion > .faq-box[lang="bn"]
 *       > h3.faq-title[.open] + .faq-body[.active]
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; pasted open state kept, else the first open
 */
CLC.registry.defineTemplate("frhajjumrah-com", "inner-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.inner.faqSection(site, faq).join("\n") : "";
});
