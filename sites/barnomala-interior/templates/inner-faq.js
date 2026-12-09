/*
 * Barnomala – Inner Page FAQ, the Bootstrap accordion of the supplied Inner
 * Page DOM: section.padding-top-bottom.bg-light > .container > .text-center.mb-5
 * (heading.large-heading + intro) + .accordion-box > .accordion#accordionExample >
 * .card[.bn-font] > hN.card-header#faq-N (one level below the FAQ heading) >
 * button.btn.btn-link + #collapseN.collapse[.show][role=region] > .card-body.
 *
 *   first heading   -> the FAQ heading (+ its paragraphs)
 *   later headings  -> one .card each; the first is expanded (show)
 */
CLC.registry.defineTemplate("barnomala-interior", "inner-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.inner.faqSection(site, faq, "padding-top-bottom bg-light").join("\n") : "";
});
