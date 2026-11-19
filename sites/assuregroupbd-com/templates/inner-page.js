/*
 * Assure Group – Inner Page, from the supplied Assure Group Inner Page DOM
 * (docs/assure-group-dom.md).
 *
 *   first heading   -> article.area-padding hero (text column | picture)
 *   later headings  -> one section.area-padding each (every H1–H6
 *                      independent); EVERY section has an image (pasted,
 *                      "Image:" line, config innerPage.sectionImages, else
 *                      /images/{heading-slug}.webp) in the DOM's image row
 *     "Image left:"                      image on the left (order-xl-last)
 *     "Cards:" / "Cards: centred" …      the deeper headings up to
 *       "End cards"                      "End cards" are .interior-card items
 *     "Process:" … "End process"         the deeper headings are .process-card
 *                                        items (01, 02, …), not sections
 *     "Columns: 2" before a list         ul.ul-style-dark.count-2
 *     "Spacing: mt-N" before a button    the button's margin class
 *   FAQ heading + deeper question headings -> FAQ section (Bootstrap accordion)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("assuregroupbd-com", "inner-page", function (content, ctx) {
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

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const cards = section.blocks.map(h.cardsMarker).find(Boolean);
    const process = section.blocks.some(h.isProcessMarker);

    if (!cards && !process) {
      out.push(...h.contentSection(site, section));
      continue;
    }

    // The following deeper headings, up to "End cards" / "End process".
    const isEnd = process ? h.isEndProcess : h.isEndCards;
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

    out.push(...h.componentSection(site, section, process ? "process" : "cards", cards || "plain", items, after));
  }

  if (faq) {
    out.push(...h.faqSection(site, faq));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
