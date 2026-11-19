/*
 * Assure Group – Inner Page FAQ, the Bootstrap accordion embedded in the
 * supplied Assure Group Inner Page DOM:
 *
 *   section.area-padding > .container > image row (FAQ heading + intro | picture)
 *     + .accordion.pr-lg-0#accordionExample > .card[.bn-font] > .card-header#headingN
 *       > h3.mb-0 > button.btn.btn-link[.collapsed][data-toggle=collapse]
 *       + #collapseN.collapse[.show][data-parent="#accordionExample"] > .card-body
 *
 *   first heading   -> the FAQ heading + its paragraphs as intro
 *   later headings  -> one .card each; the first is expanded (show)
 */
CLC.registry.defineTemplate("assuregroupbd-com", "inner-faq", (content, { site, helpers: h }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? h.faqSection(site, faq).join("\n") : "";
});
