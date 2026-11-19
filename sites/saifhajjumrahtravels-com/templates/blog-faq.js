/*
 * Saif Hajj Umrah – Blog Page FAQ: the FAQ <section> of the Blog Page DOM
 * (div.mb-5 > h2 + intro, .accordion-box > .accordion#accordionExample
 * > .card > .card-header#faq-N > h3 > button + .collapse > .card-body).
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .card each; the first is open (show)
 */
CLC.registry.defineTemplate("saifhajjumrahtravels-com", "blog-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.blog.faqSection(site, faq).join("\n") : "";
});
