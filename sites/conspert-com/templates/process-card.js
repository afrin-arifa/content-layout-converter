/*
 * Conspert – Process Card, from the Inner Page's card section: the process section (ul.process-list.mt-5 steps; plain).
 * The markup is the Inner Page's own (docs/*-dom.md); see core/card-sections.js:
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one card, in order
 *   "End process" or a button in the last card    -> below the cards
 *   a pasted "Process:" line is ignored, so the Inner Page's section works unchanged
 */
CLC.registry.defineTemplate("conspert-com", "process-card", (content, { site, helpers }) =>
  CLC.cardSections.renderFromInner(content.sections, {
    isMarker: helpers.isProcess,
    isEnd: helpers.isEndProcess,
    isButton: (block) => CLC.conventions.isButton(block),
    render: (section, cards, after) => helpers.contentSection(site, section, 1, { left: true, steps: cards, after }),
  }),
);
