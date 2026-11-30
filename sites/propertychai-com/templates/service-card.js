/*
 * Property Chai – Service Card, from the card section of the Inner Page DOM
 * pasted on 2026-11-19 ("Other plot sizes available", docs/propertychai-dom.md):
 *
 *   section.padding-top-bottom > .container
 *     > .text-center.mb-5 (heading + intro)
 *     + .row > .col-md-6.col-lg-4… > .service-card
 *         > .service-img > picture + .service-content > div.small-heading + p
 *     + what follows "End cards"
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading -> one card: its picture (pasted image / "Image:"
 *                          line / innerPage.cards.images, else named after
 *                          the title), the title, its text
 *   "End cards" or a button in the last card -> below the cards
 *
 * The markup is the Inner Page's "Cards:" section (partials-inner.js).
 */
CLC.registry.defineTemplate("propertychai-com", "service-card", function (content, ctx) {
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

  const page = h.newPage();

  // The DOM's card section has no background (Inner Page section style 1).
  if (section) {
    return h.contentSection(site, section, 1, page, { cards, after }).join("\n");
  }

  // No section heading: the card row only.
  return [
    '<section class="padding-top-bottom">',
    "    <div class=\"container\">",
    `        <div class="${site.innerPage.cards.rowClass}">`,
    ...cards.flatMap((card, n) => h.serviceCard(site, card, n, cards.length, page, "            ")),
    "        </div>",
    ...h.renderBlocks(site, after, "        "),
    "    </div>",
    "</section>",
  ].join("\n");
});
