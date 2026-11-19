/*
 * Concept Excellence – Inner Page FAQ, the FAQ embedded in the supplied
 * Inner Page DOM (docs/concept-excellence-dom.md):
 *
 *   section.padding-top-bottom.bg-gold > .container
 *     > .col-lg-11.text-center.mx-auto.mb-5 (h2 + intro)
 *     + .accordion > .faq-box[lang="ar"] > h3.faq-title[.open] + .faq-body[.active]
 *
 *   first heading   -> the FAQ heading + its paragraphs as intro
 *   later headings  -> one .faq-box each (the question stays inside the FAQ)
 */
CLC.registry.defineTemplate("conceptexcellence-com", "inner-faq", (content, { site, helpers: h }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? h.faqSection(site, faq).join("\n") : "";
});
