/*
 * Trendy Furniture – Service Card, from the card section of the Inner Page
 * DOM pasted on 2026-11-19 ("Complete apartment interior design services in
 * Dhaka", docs/trendy-furniture-dom.md):
 *
 *   section.padding-top-bottom.bg-color > .container
 *     > .col-xl-11.text-center.mx-auto.mb-5 (heading + intro)
 *     + .row.justify-content-center > .col-xl-4.col-md-6… > .service-card
 *         > .service-img > picture + .service-content > div.small-heading + p
 *     + what follows "End cards" (buttons centred)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading -> one card: its picture (pasted image / "Image:"
 *                          line / innerPage.cards.images), the title, its text
 *   "End cards" or a button in the last card -> below the cards
 *
 * The markup is the Inner Page's "Cards:" section (partials-inner.js cardsBody).
 */
CLC.registry.defineTemplate("trendyfurnitureltd-com", "service-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndCards,
    isMarker: h.isCardsLine,
    isButton: CLC.conventions.isButton,
  });

  if (!cards.length) {
    return "";
  }

  // The DOM's card section is on bg-color (Inner Page section style 0); no heading: the card row only.
  return h.contentSection(site, section, 0, h.newPage(), { kind: "cards", cards, after }).join("\n");
});
