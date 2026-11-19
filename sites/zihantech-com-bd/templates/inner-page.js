/*
 * Zihan Tech – Inner Page, from the Inner Page DOM pasted on 2026-11-18
 * ("Biomass pellet machines supplier in Bangladesh", docs/zihantech-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero (h1 + blocks | picture)
 *   later headings  -> one section each (every H1–H6 independent), in order,
 *                      every one with an image (pasted, "Image:" line,
 *                      innerPage.sectionImages, else innerPage.fallbackImages)
 *                      in the DOM's row; background / image side in turn from
 *                      innerPage.sectionStyles
 *     "Image left:" / "Image right:"  the image side of that section
 *     "Columns: 2" / "Columns: lg-2"  the next list's count-md-2 / count-lg-2
 *     "Cards:"     the deeper headings that follow become .service-card cards;
 *                  "End cards" (or a button in the last card) starts the
 *                  centred blocks after them
 *     "CTA:"       the .cta-section call-to-action (not counted in turn)
 *   FAQ heading + deeper question headings -> the FAQ section (.accordion > .card)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("zihantech-com-bd", "inner-page", function (content, ctx) {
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
  let n = 0;

  for (let index = start + 1; index < sections.length; index += 1) {
    if (faq && index === faq.index) {
      out.push(...h.faqSection(site, faq, h.sectionClass(h.styleAt(site, n))));
      n += 1;
      index += faq.count - 1;
      continue;
    }

    const section = sections[index];

    if (section.blocks.some(h.isCtaMarker)) {
      out.push(...h.ctaSection(site, { ...section, blocks: section.blocks.filter((b) => !h.isCtaMarker(b)) }, page));
      continue;
    }

    if (section.blocks.some(h.isCardsMarker)) {
      // The deeper headings that follow are the cards.
      const cards = [];
      let after = [];

      while (index + 1 < sections.length && sections[index + 1].level > section.level && !(faq && index + 1 === faq.index)) {
        const card = { ...sections[(index += 1)] };
        const end = card.blocks.findIndex(h.isEndCards);

        cards.push(card);

        if (end >= 0) {
          after = card.blocks.slice(end + 1);
          card.blocks = card.blocks.slice(0, end);
          break;
        }
      }

      // A button in the last card goes below the cards (as in the DOM).
      const last = cards[cards.length - 1];

      if (last && !after.length) {
        const at = last.blocks.findIndex(h.isButton);

        if (at >= 0) {
          after = last.blocks.slice(at);
          last.blocks = last.blocks.slice(0, at);
        }
      }

      out.push(...h.cardsSection(site, section, cards, after, n, page));
      n += 1;
      continue;
    }

    out.push(...h.contentSection(site, section, n, page));
    n += 1;
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
