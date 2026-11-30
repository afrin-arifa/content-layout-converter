/*
 * Zihan Tech – Service Card, from the card section of the Inner Page DOM
 * pasted on 2026-11-18 ("Equipment used in the biomass pellet production
 * line", docs/zihantech-dom.md):
 *
 *   section.padding-top-bottom > .container
 *     > .text-center (heading + intro)
 *     + .row.justify-content-center.mt-5 > .col-lg-4.col-md-6… > .service-card
 *         > .service-img > picture 480×355 lazy
 *         + .service-content > h3 + .service-text > p
 *     + div.text-center.mt-5 (what follows "End cards", e.g. the button)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one card, in order
 *   "End cards" or a button in the last card  -> below the cards, centred
 *
 * The markup is the Inner Page's "Cards:" section (partials-inner.js cardsSection).
 */
CLC.registry.defineTemplate("zihantech-com-bd", "service-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndCards,
    isMarker: h.isCardsMarker,
    isButton: h.isButton,
  });

  if (!cards.length) {
    return "";
  }

  const page = h.newPage();

  // The DOM's card section has no background (Inner Page section style 1).
  if (section) {
    return h.cardsSection(site, section, cards, after, 1, page).join("\n");
  }

  // No section heading: the card row only (and the centred blocks after it).
  const cols = h.cardColumns(cards.length);

  return [
    '<section class="padding-top-bottom">',
    "    <div class=\"container\">",
    '        <div class="row justify-content-center">',
    ...cards.flatMap((card, k) => h.serviceCard(site, card, cols[k], "            ", page)),
    "        </div>",
    ...(after.length ? ['        <div class="text-center mt-5">', ...h.renderBlocks(site, after, "            ", ""), "        </div>"] : []),
    "    </div>",
    "</section>",
  ].join("\n");
});
