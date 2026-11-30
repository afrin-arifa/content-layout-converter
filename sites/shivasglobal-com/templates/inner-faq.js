/*
 * Shivas Global – Inner Page FAQ, the FAQ block of the Inner Page DOM pasted
 * on 2026-11-30:
 *
 *   div.padding-top-bottom.bg-ash > .container > h2.theme-heading.mb-5 (+ intro)
 *     + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active] > p
 */
CLC.registry.defineTemplate("shivasglobal-com", "inner-faq", (content, { site, helpers }) =>
  helpers.inner.faqSection(site, CLC.faqSections.faqFromSections(content.sections), "bg-ash").join("\n"),
);
