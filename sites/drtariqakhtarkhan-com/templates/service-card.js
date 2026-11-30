/*
 * Dr. Tariq Akhtar Khan – Service Card, from the "Common conditions that may
 * cause tenesmus" section of the Inner Page DOM pasted on 2026-11-30
 * (docs/drtariq-dom.md):
 *
 *   div.common-sec > .container
 *     > .text-center (h2.common-heading + intro)
 *     + .row.justify-content-center.mt-5 > .col-md-6.col-lg-4.col-xl-3… > .service-box
 *         > h3.small-heading [a] + .img-box > [a] > .circle-animation + img 150×150 lazy + p
 *     + .text-center.mt-5 > a.main-btn (a button after the cards)
 *
 *   first heading, when deeper headings follow -> the section heading + intro
 *   every other heading -> one card (its pasted image / "Image:" line, else
 *                          /images/{title-slug}.webp; a linked title links the image)
 *   "End services" or a button in the last card -> below the cards
 *
 * The markup is the Inner Page's "Services:" section (partials-inner.js).
 */
CLC.registry.defineTemplate("drtariqakhtarkhan-com", "service-card", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { section, cards, after } = CLC.cardSections.splitCards(content.sections, {
    isEnd: h.isEndServices,
    isMarker: h.isServices,
    isButton: h.isButtonBlock,
  });

  return cards.length ? h.servicesSection(site, section, cards, after).join("\n") : "";
});
