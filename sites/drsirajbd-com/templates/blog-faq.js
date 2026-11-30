/*
 * Dr. Siraj – Blog Page FAQ, the FAQ section of the Blog Page DOM pasted on
 * 2026-11-30:
 *
 *   <section> > .border-line > h2 + intro + .accordion > .faq-box[.bn-font]
 *     > h3.faq-title[.open] + .faq-body[.active] > p
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open; a Bangla question
 *                      gets "faq-box bn-font"
 */
CLC.registry.defineTemplate("drsirajbd-com", "blog-faq", (content, { site, helpers }) =>
  helpers.blog.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
