/*
 * Hajj with Aysha – Inner Page, from ~/abit/hajj-with-aysha/umrah/umrah.html (docs/aysha-dom.md).
 *
 *   first heading  -> article.padding-top-bottom hero: h1.theme-head-II, text, a.theme-btn.mt-4
 *                     (default "Get Umrah Packages") | picture.mask-style-one (image right)
 *   later headings -> section.padding-top-bottom each (every H1–H6 independent); background from a
 *                     "Background: name" line ("none" = plain), else package-bg, islamic-pattern,
 *                     plain in turn
 *     "Centered"                       .col-lg-11.text-center header (+ a ##placeholder## line after it)
 *     a pasted image / "Image:" line   the image row; image left, right, left … in turn;
 *                                      picture.mask-style-two, -three … in turn ("Mask: seven" names one)
 *     no image                         heading + text, lists, button
 *     "Cards:" … "End cards"           deeper headings -> .service-wrapper cards (icon = the card's image)
 *     "CTA" / "CTA: call text"         section > .call-action-bg
 *   FAQ heading + deeper question headings -> section.shape-bg FAQ
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("hajjwithaysha-com", "inner-page", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const backgrounds = site.innerPage.backgrounds;
  const masks = site.innerPage.masks;
  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let turn = 0;
  let rows = 0;

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const bg = backgrounds[turn % backgrounds.length];

    if (section.blocks.some(h.ctaLine)) {
      out.push(...h.ctaSection(site, section));
      continue;
    }

    if (section.blocks.some(h.isCards)) {
      const cards = [];
      let after = [];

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

      out.push(...h.cardsSection(site, section, cards, after, bg));
    } else {
      const image = !section.blocks.some(h.isCentered) && h.hasImage(site, section.blocks);

      out.push(...h.contentSection(site, section, bg, rows % 2 === 0, masks[rows % masks.length]));

      if (image) {
        rows += 1;
      }
    }

    turn += 1;
  }

  if (faq) {
    out.push(...h.faqSection(site, faq));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
