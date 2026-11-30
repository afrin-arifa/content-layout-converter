/*
 * Saif Hajj Umrah – Process Card, from the process section of the Inner Page
 * DOM pasted on 2026-11-18 ("Step-by-step hajj pre-registration process from
 * Bangladesh", docs/saif-hajj-dom.md):
 *
 *   section.padding-top-bottom > .container > heading + intro (paragraphs, lists)
 *     + ul.process-list.mt-5 > li > span "01" + div > div (step title) + text
 *     + what follows "End steps"
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading                       -> one step, in order
 *   "End steps" or a button in the last step  -> below the list
 *
 * As in the DOM, this section has no image (the Inner Page adds one to every
 * section; the Process Card keeps the supplied section as it is).
 */
CLC.registry.defineTemplate("saifhajjumrahtravels-com", "process-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndSteps,
    isMarker: h.isStepsMarker,
    isButton: CLC.conventions.isButton,
  });

  if (!cards.length) {
    return "";
  }

  // The DOM's process section has no background (Inner Page section style 1).
  return h.processSection(site, section, 1, cards, after).join("\n");
});
