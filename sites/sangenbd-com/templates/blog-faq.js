/*
 * Sangen – Blog FAQ: the FAQ <section> of the Sangen Bangla blog
 * (<section> + h2 + intro + .accordion.mt-5) with the faq-box accordion.
 *
 *   first heading   -> <h2> (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open / active
 */
CLC.registry.defineTemplate("sangenbd-com", "blog-faq", (content, { site, helpers: h }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return h.blogFaqSection(site, faq).join("\n");
});
