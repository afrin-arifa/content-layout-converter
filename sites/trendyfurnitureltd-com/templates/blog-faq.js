/*
 * Trendy Furniture – Blog Page FAQ: the FAQ <section> of the Blog Page DOM
 * (h2 + intro, .accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]).
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open
 */
CLC.registry.defineTemplate("trendyfurnitureltd-com", "blog-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.blog.faqSection(site, faq).join("\n") : "";
});
