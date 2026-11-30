/*
 * Sangen – Step Card, from the step section of the Inner Page DOM pasted on
 * 2026-11-30 ("Why study in Europe from Bangladesh", docs/sangen-dom.md):
 *
 *   section.area-padding.common-bg > .container
 *     > .col-xl-11.text-center.mx-auto.mb-5 (heading + intro)
 *     + .process-grid > .step-card > .step-number "01"
 *                                   + .step-content > div.small-heading + p
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one step card, in order
 *   "End steps" or a button in the last step  -> below the grid
 *
 * The markup is the Inner Page's "Steps:" section (partials-inner.js).
 */
CLC.registry.defineTemplate("sangenbd-com", "step-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEnd("steps"),
    isMarker: h.isMarker("steps"),
    isButton: h.isButtonBlock,
  });

  return cards.length ? h.stepsSection(site, section, cards, after, "area-padding common-bg").join("\n") : "";
});
