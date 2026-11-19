/*
 * Optimal Interior – Inner Page FAQ, from the supplied Optimal Interior FAQ DOM:
 *
 *   <section class="common-sec faq-questions">
 *     <div class="mb-4"> <h2>…</h2> intro </div>
 *     <div class="accordion-box pr-0"><div class="panel-group" id="accordion">
 *       .panel.panel-default > .panel-heading > h3.panel-title > a.accordion-toggle
 *       + #collapseOne.panel-collapse.collapse.in > .panel-body   (first one open)
 *
 *   first heading   -> the FAQ heading (h2) + its paragraphs as intro
 *   later headings  -> one panel each (the question stays inside the FAQ)
 */
CLC.registry.defineTemplate("optimalinterior-com", "inner-faq", (content, { site, helpers: h }) => {
  const faq = CLC.faqSections.faqFromSections(content.sections);

  return faq ? h.faqSection(site, faq).join("\n") : "";
});
