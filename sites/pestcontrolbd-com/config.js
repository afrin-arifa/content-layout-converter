/*
 * Quick Knock Pest Control – pestcontrolbd.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/pestcontrolbd quick knock/service/commercial-pest-control.html
 *   Table (thead.bg-secondary.text-white) and the plain note blockquote: the
 *   same site's service/factories.html.
 * No blog page in the folder, so the Blog Page stays pending. See docs/pestcontrolbd-dom.md.
 */
CLC.registry.registerSite({
  id: "pestcontrolbd-com",
  label: "pestcontrolbd.com",
  domain: "pestcontrolbd.com",

  images: {
    basePath: "/images/",
  },

  // a.btn.common-btn.mt-3[rel=nofollow]. "Button: <link>" keeps its link and label
  // (a tel: link too); "Call: label" -> tel:##phonecode## with that label.
  buttons: {
    link: { label: "Book Pest Treatment", href: "/about-us/contact-us" },
    phone: { label: "Call Us", href: "tel:##phonecode##" },
  },

  innerPage: {
    picture: { media: "(max-width:440px)", width: 690, height: 400 },
    icon: { width: 150, height: 150 },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
    cta: "##common-cta-section##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Service cards", open: "Cards:", close: "End cards" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "service-card": "independent",
  },

  domTemplate: {
    buttonSelector: "a.common-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "inner-faq": "available",
    "service-card": "available",
  },

  helpers: ["partials.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "service-card": "service-card.js",
  },
});
