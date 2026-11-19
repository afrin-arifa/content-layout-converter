/*
 * Assure Group – Product Card, from the supplied card section ("Complete
 * kitchen interior design and execution services in Dhaka"):
 *
 *   section.area-padding > .container
 *     > div.text-center > h2 + intro + .row
 *         > .col-lg-4.col-md-6[.mb-4…] > .interior-card.h-100
 *             > picture (545×300 lazy) + .interior-card-content > h3 + p
 *     + div.text-center > a.slider-btn.d-inline-block.mt-5   (the CTA)
 *
 *   first heading, when deeper headings follow -> the section heading
 *                   (its paragraphs: the introduction; not a card)
 *   every other heading -> one card: its picture, the heading (h3), its text;
 *                   any number of cards, in order
 *   a button after the last card's text (or after "End cards") -> the CTA
 *
 * The markup is the Inner Page's "Cards: centred" section (partials.js).
 */
CLC.registry.defineTemplate("assuregroupbd-com", "product-card", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const all = content.sections;
  const intro = all.length && all[0].isIntro ? all[0] : null;
  const headed = intro ? all.slice(1) : all;

  if (!headed.length) {
    return "";
  }

  // The section heading: the first heading when the following headings are deeper.
  const [first, ...others] = headed;
  const isSection = others.length > 0 && others.every((card) => card.level > first.level);
  const section = isSection ? { ...first, blocks: [...(intro ? intro.blocks : []), ...first.blocks] } : null;
  const cards = (isSection ? others : headed).map((card) => ({ ...card }));
  let after = [];

  // The CTA: everything from "End cards" or the first button in the last card's blocks.
  if (cards.length) {
    const last = cards[cards.length - 1];
    const end = last.blocks.findIndex((block) => h.isEndCards(block) || h.isButton(block));

    if (end >= 0) {
      after = last.blocks.slice(h.isEndCards(last.blocks[end]) ? end + 1 : end);
      last.blocks = last.blocks.slice(0, end);
    }
  }

  return h.productCardSection(site, section, cards, after).join("\n");
});
