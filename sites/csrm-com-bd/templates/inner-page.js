/*
 * CSRM – Inner Page, from the supplied CSRM Inner Page DOM
 * (service/bulk-rebar-supply.html, docs/csrm-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero: text column
 *                      (h1.theme-heading, blocks, a.theme-btn) | picture 670×600
 *   later headings  -> one section.padding-top-bottom each (every H1–H6
 *                      independent); backgrounds alternate dark-bg, plain, …
 *     a pasted image / "Image:" line -> the image/text row
 *     "Image left:"                  -> image on the left (order-lg-last)
 *     "Row:"                         -> blocks before it go above the row
 *     "Centre:"                      -> .col-lg-11.text-center.mx-auto block
 *     "Cards:" … "End cards"         -> the deeper headings between are
 *                                       .common-item product cards (titles
 *                                       stay in their card, not sections)
 *     "Columns: 2" before a list     -> ul.theme-list.count-md-2
 *     "Note: …" / pasted blockquote  -> blockquote.highlighted-note
 *   FAQ heading + deeper question headings -> FAQ section (.accordion)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("csrm-com-bd", "inner-page", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);

  // Content before the first heading belongs to the hero.
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let count = 0;

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];

    if (section.blocks.some(h.isCardsMarker)) {
      const cards = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const item = rest[(index += 1)];
        const end = item.blocks.findIndex(h.isEndCards);

        if (end >= 0) {
          cards.push({ ...item, blocks: item.blocks.slice(0, end) });
          after = item.blocks.slice(end + 1);
          break;
        }

        cards.push(item);
      }

      out.push(...h.cardSection(site, section, cards, after, count));
    } else {
      out.push(...h.contentSection(site, section, count));
    }

    count += 1;
  }

  if (faq) {
    out.push(...h.faqSection(site, faq, h.sectionClass(site, count)));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
