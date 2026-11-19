/*
 * Assure Group – Process Card, from the supplied process section ("Our
 * kitchen interior design process"):
 *
 *   section.area-padding > .container
 *     > div.col-lg-10.mx-auto.text-center > h3 + intro
 *     + .row > .col-lg-4.col-md-6[.mb-4…] > .process-card.h-100
 *         > span.process-number + div.process-title + p
 *     + div.text-center > a.slider-btn.d-inline-block.mt-5   (the CTA)
 *
 *   first heading, when deeper headings follow -> the section heading
 *                   (its paragraphs: the introduction; not a card)
 *   every other heading -> one process card, in order, any number. A number
 *                   at the start of the heading ("01 Title") is kept as
 *                   written; otherwise 01, 02, … is written
 *   a button after the last card's text (or after "End process") -> the CTA
 *
 * The markup is the Inner Page's "Process:" section (partials.js), without
 * the section image (the supplied section has none).
 */
CLC.registry.defineTemplate("assuregroupbd-com", "process-card", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const all = content.sections;
  const intro = all.length && all[0].isIntro ? all[0] : null;
  const headed = intro ? all.slice(1) : all;

  if (!headed.length) {
    return "";
  }

  const [first, ...others] = headed;
  const isSection = others.length > 0 && others.every((card) => card.level > first.level);
  const section = isSection ? { ...first, blocks: [...(intro ? intro.blocks : []), ...first.blocks] } : null;
  const cards = (isSection ? others : headed).map((card) => ({ ...card }));
  let after = [];

  // The CTA: everything from "End process" or the first button in the last card's blocks.
  if (cards.length) {
    const last = cards[cards.length - 1];
    const end = last.blocks.findIndex((block) => h.isEndProcess(block) || h.isButton(block));

    if (end >= 0) {
      after = last.blocks.slice(h.isEndProcess(last.blocks[end]) ? end + 1 : end);
      last.blocks = last.blocks.slice(0, end);
    }
  }

  return h.processCardSection(site, section, cards, after).join("\n");
});
