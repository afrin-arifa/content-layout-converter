/*
 * Zihan Tech – Blog Page FAQ: the FAQ <section> of the supplied Blog Page DOM
 * (blog/what-is-aac-block-bn.html):
 *
 *   <section> > h2.text-center + .accordion-box > .accordion#accordionExample
 *     > .card > .card-header#faq-N > h3 > button.btn.btn-link[.collapsed]
 *       + #collapseN.collapse[.show] > .card-body
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .card each; the first is open (show)
 */
CLC.registry.defineTemplate("zihantech-com-bd", "blog-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.blog.faqSection(site, helpers.blog.languageOf(faq.section.title), faq).join("\n") : "";
});
