/*
 * CSRM – Blog Page FAQ: the FAQ <section> of the supplied CSRM Bangla Blog
 * Page DOM (not the Inner Page FAQ):
 *
 *   <section> > h2 (no class) + intro + .accordion.mt-5
 *     > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open / active
 */
CLC.registry.defineTemplate("csrm-com-bd", "blog-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.blog.faqSection(site, faq).join("\n") : "";
});
