/*
 * Quick Knock Pest Control – Inner Page, from
 * ~/abit/pestcontrolbd quick knock/service/commercial-pest-control.html (docs/pestcontrolbd-dom.md).
 *
 *   first heading  -> article.common-sec hero: h1.common-heading, text, a.btn.common-btn.mt-3
 *                     (default "Book Pest Treatment") | picture.img-box (.webp, image right)
 *   later headings -> section.common-sec each (every H1–H6 independent):
 *     a pasted image / "Image:" line   the image row; image left, right, left … in turn
 *     no image                         heading + text, lists, table, note, button
 *     "Cards:" … "End cards"           deeper headings -> .single-service cards (an image -> .icon-box);
 *                                      "Centered" centres the heading and intro
 *     "##common-cta-section##"         that placeholder right after the section
 *   FAQ heading + deeper question headings -> FAQ section
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("pestcontrolbd-com", "inner-page", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let rows = 0;

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    let cta = section.blocks.some(h.isCtaPlaceholder);

    if (section.blocks.some(h.isCards)) {
      const cards = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const card = { ...rest[(index += 1)] };
        const end = card.blocks.findIndex(h.isEndCards);

        cta = cta || card.blocks.some(h.isCtaPlaceholder);

        if (end >= 0) {
          after = card.blocks.slice(end + 1);
          card.blocks = card.blocks.slice(0, end);
          cards.push(card);
          break;
        }

        cards.push(card);
      }

      out.push(...h.cardsSection(site, section, cards, after));
    } else {
      out.push(...h.contentSection(site, section, rows % 2 === 0));

      if (h.hasImage(site, section.blocks)) {
        rows += 1;
      }
    }

    if (cta) {
      out.push(site.placeholders.cta);
    }
  }

  if (faq) {
    out.push(...h.faqSection(site, faq));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
