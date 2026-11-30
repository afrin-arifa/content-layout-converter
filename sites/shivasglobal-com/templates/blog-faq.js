/*
 * Shivas Global – Blog Page FAQ, the FAQ section of the Blog Page DOM pasted
 * on 2026-11-30:
 *
 *   <section> > .container > h2.theme-heading.mb-5 (+ intro)
 *     + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active] > p
 *
 * Inside the Bangla blog the boxes are plain; an English FAQ gives a Bangla
 * question "faq-box bn-font".
 */
CLC.registry.defineTemplate("shivasglobal-com", "blog-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return helpers.blog.faqSection(site, faq, "", helpers.blog.languageOf(faq.section ? faq.section.title : "")).join("\n");
});
