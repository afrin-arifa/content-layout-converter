/*
 * AB Power – Inner Page, from ~/abit/AB Power/service and solution/switchgear-installation.html
 * (docs/abpower-dom.md).
 *
 *   first heading  -> article.common-sec hero: h1.common-heading, text, a.btn.common-btn.mt-4
 *                     (default "Get a Free Quote") | picture (.jpg, image right)
 *   later headings -> section.common-sec each (every H1–H6 independent):
 *     a pasted image / "Image:" line   the image row; image left, right, left … in turn
 *     no image                         heading + text, lists ("Columns: 2" / "Columns: lg-2"), button
 *     "Cards:" … "End cards"           deeper headings -> .common-box cards (3 per lg row)
 *     "##common-cta##"                 that placeholder right after the section
 *   FAQ heading + deeper question headings -> FAQ section
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("abpowerbd-com", "inner-page", function (content, ctx) {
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
    let cta = section.blocks.some(helpers.isCtaPlaceholder);

    if (section.blocks.some(helpers.isCards)) {
      const cards = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const card = { ...rest[(index += 1)] };
        const end = card.blocks.findIndex(helpers.isEndCards);

        cta = cta || card.blocks.some(helpers.isCtaPlaceholder);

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

      if (helpers.hasImage(site, section.blocks)) {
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
