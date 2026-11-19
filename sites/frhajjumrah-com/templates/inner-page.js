/*
 * FR Hajj Umrah – Inner Page, from the supplied FR Hajj Umrah Inner Page DOM
 * ("Shariah Supervised Hajj Consultancy in Bangladesh", docs/frhajjumrah-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero (h1.theme-heading +
 *                      blocks | picture.mask-style-two)
 *   later headings  -> one section each (every H1–H6 independent), in order;
 *                      every content section has an image (pasted, "Image:"
 *                      line, innerPage.sectionImages, else the next
 *                      innerPage.fallbackImages one) in the DOM's image row,
 *                      classes / image side in turn from innerPage.sectionStyles
 *     "Image left:" / "Image right:"  the image side of that section
 *     "Spacing: mt-N" before a button  its margin class (default mt-3)
 *     "CTA:"                          the .custom-design call-to-action section
 *   FAQ heading + deeper question headings -> the FAQ section with the shared
 *                      FAQ accordion, in its own position; questions never sections
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("frhajjumrah-com", "inner-page", function (content, ctx) {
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

  // The images used on this page, so a fallback image is never repeated.
  const page = h.newPage();
  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...sections[0].blocks, ...first.blocks] } : first, page)];
  let count = 0;

  for (let index = start + 1; index < sections.length; index += 1) {
    // The FAQ stays where it is in the content, as one component.
    if (faq && index === faq.index) {
      out.push(...h.faqSection(site, faq));
      index += faq.count - 1;
      continue;
    }

    const section = sections[index];

    if (section.blocks.some(h.isCtaMarker)) {
      out.push(...h.ctaSection(site, section));
    } else {
      out.push(...h.contentSection(site, section, count, page));
      count += 1;
    }
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
