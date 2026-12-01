/*
 * Eco Sphere – Common Card: the industries card section the user pasted on 2026-12-01
 * (docs/ecosphere-dom.md). The markup is the Inner Page's "Industries:" section
 * (partials.js industriesSection; bg-color as in the DOM); see core/card-sections.js:
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one .industry-card: "Icon: slug | alt" and
 *                                                "Image: slug | alt" (else the title's slug)
 *   "End industries" or a button in the last card -> below the cards
 *   a pasted "Industries:" line is ignored, so the Inner Page's section works unchanged
 */
CLC.registry.defineTemplate("ecosphereasia-com-my", "common-card", (content, { site, helpers }) =>
  CLC.cardSections.renderFromInner(content.sections, {
    isMarker: helpers.isIndustries,
    isEnd: helpers.isEndIndustries,
    isButton: (block) => CLC.conventions.isButton(block),
    render: (section, cards, after) => helpers.industriesSection(site, section, cards, after, 0),
  }),
);
