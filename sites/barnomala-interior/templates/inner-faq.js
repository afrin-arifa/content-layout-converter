/*
 * Barnomala – Inner Page FAQ, the Bootstrap accordion of the supplied Inner
 * Page DOM: section.padding-top-bottom.bg-light > .container > [image row with
 * h3.large-heading] + .accordion-box > .accordion#accordionExample > .card[.bn-font]
 * > h4.card-header#faq-N > button.btn.btn-link + #collapseN.collapse[.show] > .card-body.
 *
 *   first heading   -> the FAQ heading (+ its paragraphs)
 *   later headings  -> one .card each; the first is expanded (show)
 */
CLC.registry.defineTemplate("barnomala-interior", "inner-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.inner.faqSection(site, faq, "padding-top-bottom bg-light").join("\n") : "";
});
