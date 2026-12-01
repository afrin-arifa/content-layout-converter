/*
 * Eco Sphere – Inner Page, from the Inner Page the user pasted on 2026-12-01
 * (docs/ecosphere-dom.md).
 *
 *   first heading  -> article.padding-top-bottom hero: h1, text, a.theme-btn.mt-4
 *                     (default "Contact for Consultation") | picture (.jpg, image right)
 *   later headings -> section.padding-top-bottom each (every H1–H6 independent);
 *                     backgrounds in turn: bg-color, plain, … (the CTA and the FAQ take a turn)
 *     a pasted image / "Image:" line   the image row; image left, right, left … in turn
 *                                      ("Image left:" / "Image right:" choose the side)
 *     no image                         heading + text, lists ("Columns: lg-2"), button
 *     "Cards:" … "End cards"           deeper headings -> .single-service-box (3 per xl row)
 *     "Steps:" … "End steps"           deeper headings -> .steps-box (01, 02 …; 3 per lg row)
 *     "Process:" … "End process"       deeper headings -> section.process-sec > .process-card
 *                                      (01, 02 …; 3 per lg row), buttons below a.theme-btn.mt-5
 *     "Eco cards:" … "End eco cards"   deeper headings -> section.services-section (dark) >
 *                                      .eco-card (picture + h3.service-title + p; 3 per lg row)
 *     "Industries:" … "End industries" deeper headings -> .industry-card (icon + title | thumb;
 *                                      4 per xl row), "Icon:" / "Image:" lines per card
 *     "CTA" / "CTA: line | highlight"  div.cta-sec
 *   FAQ heading + deeper question headings -> FAQ section
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("ecosphereasia-com-my", "inner-page", function (content, ctx) {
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
    } else if ([h.isCards, h.isSteps, h.isProcess, h.isIndustries, h.isEcoCards].some((test) => section.blocks.some(test))) {
      const steps = section.blocks.some(h.isSteps);
      const process = !steps && section.blocks.some(h.isProcess);
      const industries = !steps && !process && section.blocks.some(h.isIndustries);
      const eco = !steps && !process && !industries && section.blocks.some(h.isEcoCards);
      const isEnd = steps ? h.isEndSteps : process ? h.isEndProcess : industries ? h.isEndIndustries : eco ? h.isEndEcoCards : h.isEndCards;
      const items = [];
      let after = [];

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const item = { ...rest[(index += 1)] };
        const end = item.blocks.findIndex(isEnd);

        if (end >= 0) {
          after = item.blocks.slice(end + 1);
          item.blocks = item.blocks.slice(0, end);
          items.push(item);
          break;
        }

        items.push(item);
      }

      out.push(...(steps ? h.stepsSection : process ? h.processSection : industries ? h.industriesSection : eco ? h.ecoCardsSection : h.cardsSection)(site, section, items, after, turn));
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
