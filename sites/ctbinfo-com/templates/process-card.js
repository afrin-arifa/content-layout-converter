/*
 * CTB Fashion – Process Card, from the Inner Page's card section: the manufacturing process section (.row.g-4.mt-2 > .col-lg-3.col-md-6; plain).
 * The markup is the Inner Page's own (docs/*-dom.md); see core/card-sections.js:
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one card, in order
 *   "End process" or a button in the last card    -> below the cards
 *   a pasted "Process:" line is ignored, so the Inner Page's section works unchanged
 */
CLC.registry.defineTemplate("ctbinfo-com", "process-card", (content, { site, helpers }) =>
  CLC.cardSections.renderFromInner(content.sections, {
    isMarker: helpers.inner.groups.process[0],
    isEnd: helpers.inner.groups.process[1],
    isButton: (block) => CLC.conventions.isButton(block),
    render: (section, cards, after) => helpers.inner.groupSection(site, "process", section, cards, after, false),
  }),
);
