/*
 * Dr. Salahuddin – Inner Page, from the Inner Page DOM pasted on 2026-11-30
 * ("Child constipation treatment in Bangladesh", docs/salahuddin-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero: h1 (bold parts ->
 *                      span.secondary-color), text, a.main-btn.mt-4 | picture 635×450
 *   later headings  -> one section each (every H1–H6 independent); backgrounds in
 *                      turn: bg-green, plain (the FAQ takes a turn too):
 *     default        the image row; its image (pasted / "Image:" line, else
 *                    /images/{heading-slug}.webp) on the right ("Image left:" moves it);
 *                    "Heading above" puts the heading above the row
 *     "Full width"   heading + text + button, no image
 *     "Cards:" … "End cards"  deeper headings -> .info-box columns (+ centred button)
 *     "Columns: 2" / "Columns: lg-2"  the next list's count-md-2 / count-lg-2
 *   "##common-cta-section##" -> that placeholder right after its section (else before the FAQ)
 *   FAQ heading + deeper question headings -> FAQ section (.card accordion, ##Disclaimer-en##)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("drsalahuddin-com", "inner-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const backgrounds = site.innerPage.backgrounds;
  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let turn = 0;
  let ctaDone = false;
  const next = () => backgrounds[turn++ % backgrounds.length];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const cards = [];
    let after = [];

    if (section.blocks.some(h.isCards)) {
      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const card = { ...rest[(index += 1)] };
        const end = card.blocks.findIndex(h.isEndCards);

        if (end >= 0) {
          after = card.blocks.slice(end + 1);
          card.blocks = card.blocks.slice(0, end);
          cards.push(card);
          break;
        }

        cards.push(card);
      }

      out.push(...h.cardsSection(site, section, cards, after, next()));
    } else {
      out.push(...h.contentSection(site, section, next()));
    }

    if (!ctaDone && [section, ...cards].flatMap((part) => part.blocks).concat(after).some(h.isCtaLine)) {
      ctaDone = true;
      out.push(site.placeholders.cta);
    }
  }

  if (!ctaDone) {
    out.push(site.placeholders.cta);
  }

  if (faq) {
    out.push(...h.faqSection(site, faq, next()));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
