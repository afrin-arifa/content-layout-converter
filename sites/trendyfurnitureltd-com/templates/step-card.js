/*
 * Trendy Furniture – Step Card: the numbered steps of the commercial interior DOM pasted
 * on 2026-12-02 ("Our commercial interior design process", docs/trendy-furniture-dom.md):
 *
 *   section.padding-top-bottom.bg-color > .container
 *     > .text-center (heading + intro)
 *     + .row.mt-5.justify-content-center > .col-md-6.col-lg-4[.mb-5 / .mb-5.mb-lg-0]
 *         > .steps-box > div.steps-number (01 …) + div.small-heading + p
 *     + .text-center > a.theme-btn.mt-5 (the buttons after "End numbered steps")
 *
 * The markup is the Inner Page's "Numbered steps:" section (partials-inner.js cardsBody).
 */
CLC.registry.defineTemplate("trendyfurnitureltd-com", "step-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndNumberedSteps,
    isMarker: h.isNumberedStepsLine,
    isButton: CLC.conventions.isButton,
  });

  if (!cards.length) {
    return "";
  }

  // The DOM's numbered steps are on bg-color (Inner Page section style 0).
  return h.contentSection(site, section, 0, h.newPage(), { kind: "numbered-steps", cards, after }).join("\n");
});
