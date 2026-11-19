/*
 * KMS Lubrica – Inner Page, from the Inner Page DOM pasted on 2026-11-19
 * ("Hydraulic oil supplier in Bangladesh", docs/kms-lubrica-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero (h1 + blocks | picture)
 *   later headings  -> one section each (every H1–H6 independent), in order,
 *                      every one an image row (pasted image, "Image:" line,
 *                      innerPage.sectionImages, else innerPage.fallbackImages);
 *                      background / image side in turn from innerPage.sectionStyles
 *     H4–H6 / "Subsections:"   deeper headings stay in the section (h4.small-heading)
 *     "Image left" / "Image right"   the image side of that section
 *     "Centered" / "Full width"      the DOM's imageless layouts instead
 *     "CTA:"                         the section.cta-sec call box (not counted in turn)
 *   FAQ heading + deeper question headings -> section.faq-bg (.accordion > .faq-box)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("kmslubricabd-com", "inner-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const sections = content.sections;
  const faq = CLC.faqSections.findFaq(sections);
  const hasIntro = sections.length > 0 && sections[0].isIntro;
  const start = hasIntro ? 1 : 0;
  const first = sections[start];

  if (!first) {
    return "";
  }

  // The images used on this page, so a fallback image is never repeated while unused ones are left.
  const page = h.newPage();
  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...sections[0].blocks, ...first.blocks] } : first, page)];
  let n = 0;

  for (let index = start + 1; index < sections.length; index += 1) {
    if (faq && index === faq.index) {
      out.push(...h.faqSection(site, faq));
      index += faq.count - 1;
      continue;
    }

    const opener = sections[index];

    if (opener.blocks.some(h.isCtaMarker)) {
      out.push(...h.ctaSection(site, opener));
      continue;
    }

    const subs = [];
    let open = opener.blocks.some(h.isSubsectionsLine);

    while (index + 1 < sections.length && !(faq && index + 1 === faq.index) && sections[index + 1].level > opener.level && (open || sections[index + 1].level >= 4)) {
      const sub = sections[(index += 1)];

      subs.push(sub);

      if (sub.blocks.some(h.isEndSubsections)) {
        open = false;
      }
    }

    out.push(...h.contentSection(site, opener, subs, n, page));
    n += 1;
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
