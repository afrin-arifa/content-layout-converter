/*
 * Eco Sphere – Step Card, from the Inner Page's card section: the steps section (.steps-box 01, 02 …, 3 per lg row; bg-color).
 * The markup is the Inner Page's own (docs/*-dom.md); see core/card-sections.js:
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one card, in order
 *   "End steps" or a button in the last card    -> below the cards
 *   a pasted "Steps:" line is ignored, so the Inner Page's section works unchanged
 */
CLC.registry.defineTemplate("ecosphereasia-com-my", "step-card", (content, { site, helpers }) =>
  CLC.cardSections.renderFromInner(content.sections, {
    isMarker: helpers.isSteps,
    isEnd: helpers.isEndSteps,
    isButton: (block) => CLC.conventions.isButton(block),
    render: (section, cards, after) => helpers.stepsSection(site, section, cards, after, 0),
  }),
);
