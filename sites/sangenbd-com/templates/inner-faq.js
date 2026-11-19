/*
 * Sangen – Inner Page FAQ:
 *
 *   <section class="area-padding"><div class="container">
 *     <div class="col-xl-11 mx-auto text-center"> <h2>…</h2> intro </div>
 *     <div class="accordion"> .faq-box … </div>      (new-index.html)
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open / active;
 *                      a Bangla question gets "faq-box bn-font" (as in the DOM)
 */
CLC.registry.defineTemplate("sangenbd-com", "inner-faq", (content, { site, helpers: h }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return h.innerFaqSection(site, faq).join("\n");
});
