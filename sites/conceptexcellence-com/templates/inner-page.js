/*
 * Concept Excellence – Inner Page, from the supplied Concept Excellence Inner
 * Page DOM (service-pages/manpower-jeddah/apartments-for-sale.html,
 * docs/concept-excellence-dom.md).
 *
 *   first heading    -> article.padding-top-bottom hero: text column
 *                       (H1, blocks, a.primary-btn) | picture 690×450
 *   later H1–H3      -> one section.padding-top-bottom each (every heading
 *                       independent); backgrounds in DOM order:
 *                       bg-gold, plain, service-sec, plain, …
 *     a pasted image / "Image:" line  -> the image/text row
 *     "Image left:"                   -> image on the left (order-lg-last)
 *     "Cards:" / "Cards: 4"           -> the following deeper headings, up to
 *                                        "End cards", are .service-card items
 *                                        (.small-heading titles, not sections)
 *     "Process:" + a list             -> ul.process-list
 *     "Note: …" / pasted blockquote   -> blockquote.highlighted-note
 *   H4–H6            -> h4.small-heading + its content, written flat inside
 *                       the current section (as in the DOM; not nested)
 *   FAQ heading + deeper question headings -> FAQ section (.accordion)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("conceptexcellence-com", "inner-page", function (content, ctx) {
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

  const hero = hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first;
  const out = [...h.hero(site, hero)];
  let count = 0;

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const marker = section.blocks.find((block) => h.cardColumns(block) != null);

    if (marker) {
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

      out.push(...h.cardSection(site, section, h.cardColumns(marker), cards, after, count));
    } else {
      // H4–H6 that follow stay in this section as flat small-heading parts.
      const subs = [];

      while (section.level <= 3 && index + 1 < rest.length && rest[index + 1].level >= 4) {
        subs.push(rest[(index += 1)]);
      }

      out.push(...h.contentSection(site, section, count, subs));
    }

    count += 1;
  }

  if (faq) {
    out.push(...h.faqSection(site, faq));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
