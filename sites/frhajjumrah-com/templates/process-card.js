/*
 * FR Hajj Umrah – Process Card, from the supplied process section
 * ("Expert Assistance for Hajj Pre-Registration in Bangladesh",
 * tests/fixtures/frhajj-process-card-reference.js, docs/frhajjumrah-dom.md):
 *
 *   section.padding-top-bottom.process-sec.two > .container
 *     > .top-part > .row > .col-xl-5 (h*.theme-head-II + intro)
 *                        + .col-xl-7 > .row > 2 × .col-md-6 > .process-card
 *     + .bottom-part > .row > .col-lg-3 × 4 > .process-card
 *   .process-card.text-left > h*.title ("1. …") + paragraphs / ul.theme-list
 *
 *   first heading   -> the section heading (its paragraphs: the introduction),
 *                      unless it is numbered ("1. …") like a card and no
 *                      deeper heading follows – then every heading is a card
 *   other headings  -> one card each, in order, any number: cards 1–2 in the
 *                      top part, the rest in the bottom part. A number at the
 *                      start of the title is kept; otherwise "N. " is added.
 */
CLC.registry.defineTemplate("frhajjumrah-com", "process-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const all = content.sections;
  const intro = all.length && all[0].isIntro ? all[0] : null;
  const headed = intro ? all.slice(1) : all;

  if (!headed.length) {
    return "";
  }

  const [first, ...others] = headed;
  const numbered = /^\s*\d+[.)]?\s/.test(first.title);
  const deeper = others.length > 0 && others.every((card) => card.level > first.level);
  const isSection = !numbered || deeper;
  const heading = isSection ? { ...first, blocks: [...(intro ? intro.blocks : []), ...first.blocks] } : null;
  const cards = isSection ? others : headed;

  return helpers.process.processSection(site, heading, cards).join("\n");
});
