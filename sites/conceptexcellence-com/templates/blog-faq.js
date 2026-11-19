/*
 * Concept Excellence – Blog FAQ: the FAQ <section> of the supplied Concept
 * Excellence Blog Page DOM:
 *
 *   <section> > div.mb-5 (h2 + intro) + .accordion
 *     > .faq-box[lang="ar"] > h3.faq-title[.open] + .faq-body[.active]
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open / active
 */
CLC.registry.defineTemplate("conceptexcellence-com", "blog-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.blog.faqSection(site, faq).join("\n") : "";
});
