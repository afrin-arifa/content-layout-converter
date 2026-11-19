/*
 * Dr. Tarafder – Blog FAQ.
 * The FAQ section from the blog source (the same markup the Blog Page uses):
 * <section>, heading without a class, intro, .accordion.mt-5.
 *
 *   first heading   -> <h2> (+ its paragraphs as intro)
 *   later headings  -> one .faq-box each; the first is open / active
 */
CLC.registry.defineTemplate("dr-tarafder", "blog-faq", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const faq = h.faqFromSections(content.sections);
  const options = {
    button: (block, indent) => h.linkButton(site.buttons.blogBook, block, indent),
    phone: (indent) => h.phoneButton(site.buttons.blogPhone, indent),
    image: (image, indent) =>
      h.picture(image, { base: site.images.basePath, width: 810, height: 300, lazy: true, className: "d-block mb-5" }, indent),
    tableClass: "table-responsive mt-5",
  };

  return h.blogFaqSection(faq, options).join("\n");
});
