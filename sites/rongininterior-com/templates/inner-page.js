/*
 * Rongin Interior – Inner Page, from ~/abit/Rongin Interior/hospitality/waiting-room.html
 * (docs/rongin-dom.md).
 *
 *   first heading  -> article.padding-top-bottom.first-section hero: h1.theme-heading, text, a.theme-btn.mt-4
 *                     (default "Get a Design Quote") | img (.jpg, image right)
 *   later headings -> section.padding-top-bottom each (every H1–H6 independent);
 *                     backgrounds in turn: plain, bg-light, … (the CTA and the FAQ take a turn)
 *     a pasted image / "Image:" line   the image row; image left, right, left … in turn
 *     no image                         heading + text, lists ("Columns: 2"), button
 *     "Cards:" … "End cards"           deeper headings -> .service-box.box-2 (col-lg-4 col-sm-6)
 *     "CTA" / "CTA: call text"         div.cta-sec
 *   FAQ heading + deeper question headings -> FAQ section
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("rongininterior-com", "inner-page", function (content, ctx) {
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
  let turn = 0;
  let rows = 0;

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];

    if (section.blocks.some(h.ctaLine)) {
      out.push(...h.ctaSection(site, section));
    } else if (section.blocks.some(h.isCards)) {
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

      out.push(...h.cardsSection(site, section, cards, after, turn));
    } else {
      out.push(...h.contentSection(site, section, turn, rows % 2 === 0));

      if (h.hasImage(site, section.blocks)) {
        rows += 1;
      }
    }

    turn += 1;
  }

  if (faq) {
    out.push(...h.faqSection(site, faq, turn));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
