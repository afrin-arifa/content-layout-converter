/*
 * Trendy Furniture – Common Card: the text-only workplace cards of the office
 * Inner Page DOM pasted on 2026-12-02 ("Office interior solutions for different
 * types of workplaces", docs/trendy-furniture-dom.md):
 *
 *   section.padding-top-bottom.bg-color > .container
 *     > .col-xl-11.text-center.mx-auto.mb-5 (heading + intro)
 *     + .row.justify-content-center.mt-4 > .col-md-6[.mb-5 / .mb-5.mb-md-0]
 *         > .service-card > div.small-heading + p
 *     + what follows "End text cards" (buttons centred)
 *
 * The markup is the Inner Page's "Text cards:" section (partials-inner.js cardsBody).
 */
CLC.registry.defineTemplate("trendyfurnitureltd-com", "common-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndTextCards,
    isMarker: h.isTextCardsLine,
    isButton: CLC.conventions.isButton,
  });

  if (!cards.length) {
    return "";
  }

  // The DOM's workplace cards are on bg-color (Inner Page section style 0).
  return h.contentSection(site, section, 0, h.newPage(), { kind: "text-cards", cards, after }).join("\n");
});
