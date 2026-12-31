/*
 * Assure Group Blog FAQ: the supplied Blog Page's Bootstrap accordion,
 * rendered as a standalone FAQ component.
 */
CLC.registry.defineTemplate("assuregroupbd-com", "blog-faq", (content, { site, helpers }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? helpers.blog.faqSection(site, faq).join("\n") : "";
});
