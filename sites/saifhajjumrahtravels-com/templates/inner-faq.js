/*
 * Saif Hajj Umrah – Inner Page FAQ: the FAQ <section> of the Inner Page DOM
 * (section.padding-top-bottom.bg-shape > .text-center.mb-5 > h2 + .accordion-box
 * > .accordion#accordionExample > .card).
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .card each; the first is open (show)
 */
CLC.registry.defineTemplate("saifhajjumrahtravels-com", "inner-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.inner.faqSection(site, faq, "padding-top-bottom bg-shape").join("\n") : "";
});
