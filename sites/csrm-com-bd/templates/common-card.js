/*
 * CSRM – Common Card, from the card section of the supplied Inner Page DOM
 * ("Rebar grades we manufacture and supply", docs/csrm-dom.md):
 *
 *   section.padding-top-bottom.dark-bg > .container > heading + intro
 *     + .row.justify-content-center > .col-md-6.mb-5… > .common-item > .common-feature
 *         > img 510×356 lazy (linked when the title is a link)
 *         + .common-content > .title > hN (+ link) + text
 *     + what follows "End cards" (a button: div.text-center.mt-5)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one card, in order
 *   "End cards" or a button in the last card  -> below the cards
 *
 * The markup is the Inner Page's "Cards:" section (partials.js cardSection).
 */
CLC.registry.defineTemplate("csrm-com-bd", "common-card", function (content, ctx) {
  const { site, helpers: h } = ctx;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndCards,
    isMarker: h.isCardsMarker,
    isButton: CLC.conventions.isButton,
  });

  if (!cards.length) {
    return "";
  }

  // The DOM's card section is the dark one (Inner Page background index 0).
  if (section) {
    return h.cardSection(site, section, cards, after, 0).join("\n");
  }

  // No section heading: the card row only.
  return [
    '<section class="padding-top-bottom dark-bg">',
    "    <div class=\"container\">",
    '        <div class="row justify-content-center">',
    ...cards.flatMap((item, n) => h.card(site, item, n, cards.length, "            ")),
    "        </div>",
    ...h.renderBlocks(site, after, "        "),
    "    </div>",
    "</section>",
  ].join("\n");
});
