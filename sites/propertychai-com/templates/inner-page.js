/*
 * Property Chai – Inner Page, from the Inner Page DOM pasted on 2026-11-19
 * ("3 Katha Plot for Sale in Dhaka", docs/propertychai-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero (h1 + blocks | picture)
 *   later headings  -> one section each (every H1–H6 independent), in order;
 *                      background / image side in turn from innerPage.sectionStyles
 *                      (the FAQ counted); every one an image row (pasted image,
 *                      "Image:" line, innerPage.sectionImages, else a fallback), or:
 *     "Locations:"   the list after it becomes the .apartment-list (map-marker items)
 *     "Cards:"       the deeper headings that follow become .service-card items
 *                    (each with its picture); "End cards" in the last one starts
 *                    the blocks after them
 *     "Full width"   the DOM's imageless full-width layout instead
 *     "Image left" / "Image right"   the image side of that section
 *     H4–H6 / "Subsections:" … "End subsections"   deeper headings stay in the section
 *   FAQ heading + deeper question headings -> the FAQ section (.accordion > .faq-box)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("propertychai-com", "inner-page", function (content, ctx) {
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

  // The images used on this page, so a fallback is never repeated while unused ones are left.
  const page = h.newPage();
  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...sections[0].blocks, ...first.blocks] } : first, page)];
  let n = 0;
  const deeper = (index, opener) => index + 1 < sections.length && !(faq && index + 1 === faq.index) && sections[index + 1].level > opener.level;

  for (let index = start + 1; index < sections.length; index += 1) {
    if (faq && index === faq.index) {
      out.push(...h.faqSection(site, faq, n));
      n += 1;
      index += faq.count - 1;
      continue;
    }

    const opener = sections[index];

    if (opener.blocks.some(h.isCardsLine)) {
      // The deeper headings that follow, up to "End cards".
      const cards = [];
      let after = [];

      while (deeper(index, opener)) {
        const card = { ...sections[(index += 1)] };
        const end = card.blocks.findIndex(h.isEndCards);

        if (end >= 0) {
          after = card.blocks.slice(end + 1);
          card.blocks = card.blocks.slice(0, end);
          cards.push(card);
          break;
        }

        cards.push(card);
      }

      out.push(...h.contentSection(site, opener, n, page, { cards, after }));
      n += 1;
      continue;
    }

    const subs = [];
    let open = opener.blocks.some(h.isSubsectionsLine);

    while (deeper(index, opener) && (open || sections[index + 1].level >= 4)) {
      const sub = sections[(index += 1)];

      subs.push(sub);

      if (sub.blocks.some(h.isEndSubsections)) {
        open = false;
      }
    }

    out.push(...h.contentSection(site, opener, n, page, { subs }));
    n += 1;
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
