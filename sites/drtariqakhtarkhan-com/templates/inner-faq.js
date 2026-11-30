/*
 * Dr. Tariq Akhtar Khan – Inner Page FAQ, the FAQ section of the Inner Page
 * DOM pasted on 2026-11-30:
 *
 *   section.common-sec > .container > .mb-5 (h2 + intro)
 *     + .accordion.mb-5#accordionExample > .card[.bn-font] (answers in <p>)
 *     + div.mt-5 > ##disclaimer-en##
 *
 *   first heading   -> the FAQ heading (+ its paragraphs as intro)
 *   later headings  -> one .card each; the first is open; a Bangla question
 *                      gets "card bn-font"
 */
CLC.registry.defineTemplate("drtariqakhtarkhan-com", "inner-faq", (content, { site, helpers }) =>
  helpers.inner.faqSection(site, CLC.faqSections.faqFromSections(content.sections)).join("\n"),
);
