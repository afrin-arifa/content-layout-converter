/*
 * N Biswas Group – Inner Page, from ~/abit/N Biswas Group/service/poultry-farm.html
 * (docs/nbiswas-dom.md).
 *
 *   first heading  -> div.inner-page-banner ("Banner: slug | highlight | text | line",
 *                     else the H1's slug / title) + article.common-sec hero: h1.theme-heading,
 *                     text, a.btn.common-btn.mt-4 | picture (.jpg, image right)
 *   later headings -> section.common-sec each (every H1–H6 independent):
 *     default        the image row; image left, right, left … in turn
 *     "Full width"   heading + text, lists, tables, button (mt-5 after a table)
 *     "Cards:" … "End cards"   deeper headings -> .non-profit-organization cards
 *                              (2 per md row); a button after "End cards" -> .text-center.mt-5
 *   FAQ heading + deeper question headings -> section with #accordionExample.accordion.mt-5
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("nbiswasgroup-com", "inner-page", function (content, ctx) {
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

  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let rows = 0;

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];

    if (section.blocks.some(helpers.isCards)) {
      const cards = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const card = { ...rest[(index += 1)] };
        const end = card.blocks.findIndex(helpers.isEndCards);

        if (end >= 0) {
          after = card.blocks.slice(end + 1);
          card.blocks = card.blocks.slice(0, end);
          cards.push(card);
          break;
        }

        cards.push(card);
      }

      out.push(...h.cardsSection(site, section, cards, after));
      continue;
    }

    out.push(...h.contentSection(site, section, rows % 2 === 0));

    if (!section.blocks.some(helpers.isFullWidth)) {
      rows += 1;
    }
  }

  if (faq) {
    out.push(...h.faqSection(site, faq));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
