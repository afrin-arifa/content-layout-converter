/*
 * Dr. Tarafder – Inner Page FAQ.
 * The FAQ section from inr.html (the same markup the Inner Page uses),
 * followed by ##related-widgets## as at the end of the source page.
 *
 *   first heading   -> <h2 class="theme-heading"> (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open / active
 */
CLC.registry.defineTemplate("dr-tarafder", "inner-faq", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const faq = h.faqFromSections(content.sections);
  const options = {
    button: (block, indent) => h.linkButton(site.buttons.book, block, indent),
    phone: (indent) => h.phoneButton(site.buttons.phone, indent),
    tableClass: "table-responsive mt-5",
  };

  return [...h.innerFaqSection(faq, options), site.placeholders.relatedWidgets].join("\n");
});
