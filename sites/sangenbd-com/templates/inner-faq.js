/*
 * Sangen – Inner Page FAQ, the FAQ section of the Inner Page DOM pasted on
 * 2026-11-30 ("FAQs about studying in Europe from Bangladesh"):
 *
 *   section.area-padding.common-bg > .container
 *     > .heading-theme > h2 + intro <p> + .accordion > .faq-box[.bn-font]
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open / active;
 *                      a Bangla question gets "faq-box bn-font" (as in the DOM)
 */
CLC.registry.defineTemplate("sangenbd-com", "inner-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return helpers.inner.faqSection(site, faq, "area-padding common-bg", helpers.accordion).join("\n");
});
