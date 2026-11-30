/*
 * Dr. Siraj – Inner Page FAQ, the FAQ section of the Inner Page DOM pasted on
 * 2026-11-30:
 *
 *   section.padding-top-bottom.bg-green > .container
 *     > .mb-5 (.border-line > h2.theme-heading + intro)
 *     + .accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]
 *     + blockquote.highlighted-note.mt-3 > ##disclaimer-en##
 */
CLC.registry.defineTemplate("drsirajbd-com", "inner-faq", (content, { site, helpers }) =>
  helpers.inner.faqSection(site, CLC.faqSections.faqFromSections(content.sections), "bg-green").join("\n"),
);
