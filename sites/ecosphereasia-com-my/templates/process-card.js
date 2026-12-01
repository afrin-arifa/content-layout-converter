/*
 * Eco Sphere – Process Card, the process section the user pasted on 2026-12-01 ("Our ESG
 * Consulting approach in Malaysia"; docs/ecosphere-dom.md). The markup is the Inner Page's
 * "Process:" section (partials.js processSection); see core/card-sections.js:
 *
 *   first heading, when deeper headings follow -> section.process-sec header (.text-center)
 *   every other heading                       -> one .process-card (01, 02 …), in order
 *   "End process" or a button in the last card -> below the cards (buttons a.theme-btn.mt-5)
 *   a pasted "Process:" line is ignored, so the Inner Page's section works unchanged
 */
CLC.registry.defineTemplate("ecosphereasia-com-my", "process-card", (content, { site, helpers }) =>
  CLC.cardSections.renderFromInner(content.sections, {
    isMarker: helpers.isProcess,
    isEnd: helpers.isEndProcess,
    isButton: (block) => CLC.conventions.isButton(block),
    render: (section, cards, after) => helpers.processSection(site, section, cards, after),
  }),
);
