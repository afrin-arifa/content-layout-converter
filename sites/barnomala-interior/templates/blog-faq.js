/*
 * Barnomala – Blog Page FAQ: the FAQ <section> of the supplied Barnomala Blog
 * Page DOM (docs/barnomala-interior-dom.md), not the Inner Page FAQ:
 *
 *   <section> > h2.theme-heading + intro (+ its section image) + .accordion.mt-5
 *     > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each (never sections, never images)
 *
 * Rendered by the shared FAQ renderer (core/faq-renderer.js) with
 * blogPage.faq. Open: the questions pasted open (.faq-title.open /
 * .faq-body.active), else the first. Bangla: a pasted .faq-box.bn-font or a
 * Bangla question.
 */
CLC.registry.defineTemplate("barnomala-interior", "blog-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.blog.faqSection(site, faq).join("\n") : "";
});
