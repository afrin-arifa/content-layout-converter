/*
 * Concept Excellence – Service Card, from the card section of the supplied
 * Inner Page DOM ("Apartment brokerage services in Jeddah",
 * docs/concept-excellence-dom.md):
 *
 *   section.padding-top-bottom > .container
 *     > .col-xl-11.text-center.mx-auto.mb-5 (heading + intro)
 *     + .row.justify-content-center[.mb-5] > .col-lg-4.col-md-6… > .service-card
 *         > .service-img > picture 510×300 lazy
 *         + .service-content > h3.small-heading (div.small-heading when linked) + p
 *     + what follows "End cards" (note, button)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one card, in order
 *   "Cards: 4" in the introduction            -> 4 per row (the DOM's
 *                                                 .col-xl-3 grid); else 3
 *   "End cards" or a button in the last card  -> below the cards
 *
 * The markup is the Inner Page's "Cards:" section (partials.js cardSection).
 */
CLC.registry.defineTemplate("conceptexcellence-com", "service-card", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const marker = content.sections.flatMap((section) => section.blocks).find((block) => h.cardColumns(block) != null);
  const columns = marker ? h.cardColumns(marker) : 3;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndCards,
    isMarker: (block) => h.cardColumns(block) != null,
    isButton: CLC.conventions.isButton,
  });

  if (!cards.length) {
    return "";
  }

  // The DOM's card section has no background (Inner Page background index 1).
  if (section) {
    return h.cardSection(site, section, columns, cards, after, 1).join("\n");
  }

  // No section heading: the card row only.
  return [
    '<section class="padding-top-bottom">',
    '    <div class="container">',
    `        <div class="row justify-content-center${after.length ? " mb-5" : ""}">`,
    ...cards.flatMap((item, n) => h.card(site, item, n, cards.length, columns, "            ")),
    "        </div>",
    ...h.renderBlocks(site, after, "        "),
    "    </div>",
    "</section>",
  ].join("\n");
});
