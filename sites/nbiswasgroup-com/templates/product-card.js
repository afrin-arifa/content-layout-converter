/*
 * N Biswas Group – Product Card, from the Inner Page's card section: the roofing types section (.non-profit-organization cards, 2 per md row).
 * The markup is the Inner Page's own (docs/*-dom.md); see core/card-sections.js:
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one card, in order
 *   "End cards" or a button in the last card    -> below the cards
 *   a pasted "Cards:" line is ignored, so the Inner Page's section works unchanged
 */
CLC.registry.defineTemplate("nbiswasgroup-com", "product-card", (content, { site, helpers }) =>
  CLC.cardSections.renderFromInner(content.sections, {
    isMarker: helpers.isCards,
    isEnd: helpers.isEndCards,
    isButton: (block) => CLC.conventions.isButton(block),
    render: (section, cards, after) => helpers.inner.cardsSection(site, section, cards, after),
  }),
);
