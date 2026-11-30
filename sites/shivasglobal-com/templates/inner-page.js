/*
 * Shivas Global – Inner Page, from the Inner Page DOM pasted on 2026-11-30
 * ("Green Palli Resort & Park", docs/shivas-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero: h1.theme-heading, text,
 *                      a.theme-btn.mt-4 > span.btn-inner | picture (.jpg, image right)
 *   later headings  -> one section each (every H1–H6 independent); backgrounds in
 *                      turn: bg-ash, plain (the CTA block and the FAQ take a turn too):
 *     default        the image row; its image (pasted / "Image:" line, else
 *                    /images/{heading-slug}.webp) left, right, left … in turn
 *                    ("Image left:" / "Image right:" choose)
 *     "Full width"   heading + text + button, no image
 *     "Centered"     .col-lg-11.text-center.mx-auto box
 *     "Cards:" … "End cards"  deeper headings -> .service-card row (+ centred button)
 *     "CTA"          div.cta-sec-resort (the heading as .cta-heading, text, buttons)
 *     "Columns: 2" / "Columns: lg-2"  the next list's count-md-2 / count-lg-2
 *   FAQ heading + deeper question headings -> div FAQ (h2.theme-heading.mb-5 + .accordion)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("shivasglobal-com", "inner-page", function (content, ctx) {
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
  let rows = 0;
  const next = () => backgrounds[turn++ % backgrounds.length];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];

    if (section.blocks.some(h.isCta)) {
      next();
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

      out.push(...h.cardsSection(site, section, cards, after, next()));
      continue;
    }

    out.push(...h.contentSection(site, section, next(), rows % 2 === 0));

    if (!section.blocks.some((block) => h.isFullWidth(block) || h.isCentered(block))) {
      rows += 1;
    }
  }

  if (faq) {
    out.push(...h.faqSection(site, faq, next()));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
