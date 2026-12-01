/*
 * Pest N Control – pestncontrol.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/pestncontrol/service/bedbug.html
 * No blog page in the folder, so the Blog Page stays pending. See docs/pestncontrol-dom.md.
 */
CLC.registry.registerSite({
  id: "pestncontrol-com",
  label: "pestncontrol.com",
  domain: "pestncontrol.com",

  images: {
    basePath: "/images/",
  },

  // a.theme-btn.mt-4[rel=nofollow]. "Call: label" -> tel:##phonecode##; a label
  // without ##phone## gets ": ##phone##".
  buttons: {
    link: { label: "Contact For More Info", href: "/about-us/contact-us" },
    phone: { label: "Get a Quote ##phone##", href: "tel:##phonecode##", number: "##phone##" },
  },

  innerPage: {
    // Section backgrounds in DOM order, repeated (the FAQ takes a turn too).
    backgrounds: ["pcs-bg", ""],
    picture: { media: "(max-width: 440px)", width: 690, height: 450 },
    cardPicture: { media: "(max-width:440px)", width: 550, height: 350 },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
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
    buttonSelector: "a.theme-btn",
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
