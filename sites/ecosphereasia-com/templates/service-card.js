/*
 * Eco Sphere (ecosphereasia.com) – Service Card: the services slider of its Inner Page DOM
 * (section.services-section > .swiper-slide > .single-service-box). The markup is the Inner
 * Page's "Cards:" section (partials.js servicesSection); see core/card-sections.js:
 *
 *   first heading, when deeper headings follow -> the section heading (h2.text-white) + intro
 *   every other heading                       -> one slide: linked title, "Image: slug | alt"
 *                                                (else /images/{slug}.webp), "Icon: slug | alt"
 *                                                (else /images/{slug}-icon.svg), text
 *   "End cards" or a button in the last card  -> below the slider (.text-center.mt-5)
 *   a pasted "Cards:" line is ignored, so the Inner Page's section works unchanged
 */
CLC.registry.defineTemplate("ecosphereasia-com", "service-card", (content, { site, helpers }) =>
  CLC.cardSections.renderFromInner(content.sections, {
    isMarker: helpers.isCards,
    isEnd: helpers.isEndCards,
    isButton: (block) => CLC.conventions.isButton(block),
    render: (section, cards, after) => helpers.servicesSection(site, section, cards, after),
  }),
);
