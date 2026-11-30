/*
 * Sangen – Service Card, from the destination section of the Inner Page DOM
 * pasted on 2026-11-30 ("Best European countries for Bangladeshi students",
 * docs/sangen-dom.md):
 *
 *   section.area-padding > .container
 *     > .col-xl-11.mx-auto.text-center.mb-5 (span.eyebrow-style from an
 *       "Eyebrow: text" line, heading, intro)
 *     + .row.justify-content-center > .col-lg-4.col-md-6… > .destination-card
 *         > .destination-image > a > picture 545×330 + .services-icon (the
 *           card's second pasted image) + .wave-img
 *         + .content > div.small-heading > a (title) + p
 *     + div.text-center.mt-4 > a.theme-btn (a button after the cards)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading -> one card (a linked title links the picture too)
 *   "End destinations" or a button in the last card -> below the cards
 *
 * The markup is the Inner Page's "Destinations:" section (partials-inner.js).
 */
CLC.registry.defineTemplate("sangenbd-com", "service-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEnd("destinations"),
    isMarker: h.isMarker("destinations"),
    isButton: h.isButtonBlock,
  });

  return cards.length ? h.destinationsSection(site, section, cards, after, "area-padding").join("\n") : "";
});
