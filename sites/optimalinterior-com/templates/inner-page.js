/*
 * Optimal Interior – Inner Page, from the supplied Optimal Interior Inner Page
 * DOM (service/artificial-turf-solution.html, docs/optimal-interior-dom.md).
 *
 *   pasted image / "Banner:" before the H1 -> div.dvLeadImg.mb-0 > picture
 *   first heading   -> article.common-sec: heading, lead p,
 *                      .row.align-items-center (text | .img-box > picture);
 *                      default button "Get a Quotation" when none is given
 *   later headings  -> one section.common-sec each (every H1–H6 independent),
 *                      <hr /> between the parts
 *     "Cards:"      the following deeper headings, up to "End cards", are
 *                   .common-box cards (.small-heading titles, not sections)
 *     "Products:"   the following deeper headings, up to "End products", are
 *                   .product-card items (.product-card__title, not sections)
 *     a pasted image / "Image:" line -> the image/text row
 *   FAQ heading + deeper question headings -> section.common-sec.faq-questions
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("optimalinterior-com", "inner-page", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);

  // Content before the first heading (the pasted banner) is an intro section.
  const hasIntro = all.length > 0 && all[0].isIntro;
  const intro = hasIntro ? all[0].blocks : [];
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const parts = [];

  // Collects the deeper headings after a marker section, up to an end line.
  function collect(index, section, isEnd) {
    const items = [];
    let after = [];

    while (index + 1 < rest.length && rest[index + 1].level > section.level) {
      const item = rest[(index += 1)];
      const end = item.blocks.findIndex(isEnd);

      if (end >= 0) {
        items.push({ ...item, blocks: item.blocks.slice(0, end) });
        after = item.blocks.slice(end + 1);
        break;
      }

      items.push(item);
    }

    return { index, items, after };
  }

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];

    if (section.blocks.some(h.isCardsMarker)) {
      const found = collect(index, section, h.isEndCards);

      index = found.index;
      parts.push(h.cardSection(site, section, found.items, found.after).join("\n"));
    } else if (section.blocks.some(h.isProductsMarker)) {
      const found = collect(index, section, h.isEndProducts);

      index = found.index;
      parts.push(h.productSection(site, section, found.items, found.after).join("\n"));
    } else {
      parts.push(h.contentSection(site, section).join("\n"));
    }
  }

  if (faq) {
    parts.push(h.faqSection(site, faq).join("\n"));
  }

  return [
    h.banner(site, intro, first).join("\n"),
    [h.hero(site, first).join("\n"), ...parts].join("\n<hr />\n"),
    site.placeholders.relatedWidgets,
  ].join("\n");
});
