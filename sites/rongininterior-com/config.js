/*
 * Rongin Interior – rongininterior.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/Rongin Interior/hospitality/waiting-room.html
 *   Image row (no image row on that page): the same site's reformat/community-center.html.
 * ~/abit/Rongin Interior/blog.html is a skeleton without content, so the Blog Page
 * stays pending. See docs/rongin-dom.md.
 */
CLC.registry.registerSite({
  id: "rongininterior-com",
  label: "rongininterior.com",
  domain: "rongininterior.com",

  images: {
    basePath: "/images/",
  },

  // a.theme-btn[.mt-4][rel=nofollow] + icon.
  //   "Button: <link>"                   -> "label <i envelopes>"
  //   "Call: label" / "Call for details" -> tel:##phonecode##, "label: ##phone##<i phone>"
  buttons: {
    link: { label: "Get a Design Quote", href: "/about-us/contact-us", icon: "fa-solid fa-envelopes" },
    phone: { label: "Call for Design", href: "tel:##phonecode##", number: "##phone##", icon: "fa-duotone fa-phone" },
  },

  innerPage: {
    // Section backgrounds in DOM order, repeated (the CTA and the FAQ take a turn too).
    backgrounds: ["", "bg-light"],
    picture: { width: 690, height: 450 },
    // The hero picture's mobile source.
    heroMedia: "(max-width: 440px)",
    cta: { call: "Talk to our Designer", button: { label: "Contact Us", href: "/about-us/contact-us" } },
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
