/*
 * CTB Fashion – Product Card, from the Inner Page's card section: the bag designs section (.bag-card, col-lg-3 col-md-6; bg-solid).
 * The markup is the Inner Page's own (docs/*-dom.md); see core/card-sections.js:
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one card, in order
 *   "End cards" or a button in the last card    -> below the cards
 *   a pasted "Cards:" line is ignored, so the Inner Page's section works unchanged
 */
CLC.registry.defineTemplate("ctbinfo-com", "product-card", (content, { site, helpers }) =>
  CLC.cardSections.renderFromInner(content.sections, {
    isMarker: helpers.inner.groups.cards[0],
    isEnd: helpers.inner.groups.cards[1],
    isButton: (block) => CLC.conventions.isButton(block),
    render: (section, cards, after) => helpers.inner.groupSection(site, "cards", section, cards, after, true),
  }),
);
