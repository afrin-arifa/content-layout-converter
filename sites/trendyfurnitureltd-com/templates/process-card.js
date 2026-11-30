/*
 * Trendy Furniture – Process Card, from the process section of the Inner
 * Page DOM pasted on 2026-11-19 ("Our apartment interior design process",
 * docs/trendy-furniture-dom.md):
 *
 *   section.padding-top-bottom.bg-color > .container
 *     > .col-xl-11.text-center.mx-auto.mb-5 (heading + intro)
 *     + .row.justify-content-center.process-wrapper > .col-lg-4.col-md-6… > .process-card
 *         > .process-content > div.small-heading + p   (no image, as in the DOM)
 *     + what follows "End steps" (buttons centred)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one step, in order
 *   "End steps" or a button in the last step  -> below the steps
 *
 * The markup is the Inner Page's "Steps:" section (partials-inner.js cardsBody).
 */
CLC.registry.defineTemplate("trendyfurnitureltd-com", "process-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndSteps,
    isMarker: h.isStepsLine,
    isButton: CLC.conventions.isButton,
  });

  if (!cards.length) {
    return "";
  }

  // The DOM's process section is on bg-color (Inner Page section style 0); no heading: the step row only.
  return h.contentSection(site, section, 0, h.newPage(), { kind: "steps", cards, after }).join("\n");
});
