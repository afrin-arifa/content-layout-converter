/*
 * Conspert – conspert.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/Conspert/service/house-renovation.html
 *   Blog Page: the user-supplied "Piling cost in Bangladesh" page.
 * See docs/conspert-dom.md.
 */
CLC.registry.registerSite({
  id: "conspert-com",
  label: "conspert.com",
  domain: "conspert.com",

  images: {
    basePath: "/images/",
  },

  // a.primary-btn[rel=nofollow] + the DOM's icon span.
  //   "Button: <link>"                    -> link (envelopes icon)
  //   "Call: label" / "Call for details"  -> tel:##phonecode##, "label: ##phone##" (phone icon)
  buttons: {
    link: { label: "Request a Quote", href: "/about-us/contact-us", icon: "fa-solid fa-envelopes" },
    phone: { label: "Call Us", href: "tel:##phonecode##", number: "##phone##", icon: "fa-solid fa-phone-arrow-up-right" },
  },

  innerPage: {
    // The hero's button when the content gives none.
    heroButton: { label: "Book a Site Inspection", href: "/about-us/contact-us" },
    // Section backgrounds in DOM order, repeated (the CTA takes a turn too).
    backgrounds: ["bg-blue", ""],
    picture: { media: "(max-width: 440px)", width: 690, height: 450 },
    cardPicture: { media: "(max-width:440px)", width: 500, height: 300 },
    // div.cta-sec defaults.
    cta: {
      tagline: "Let’s Connect",
      call: "Call Us Today",
      button: { label: "Contact Us Now", href: "/about-us/contact-us", icon: "fas fa-regular fa-envelope" },
    },
  },

  blogPage: {
    picture: { media: "(max-width: 440px)", width: 850, height: 400 },
    buttons: {
      link: { label: "Request for Quote", href: "/about-us/contact-us", icon: "fa-solid fa-envelopes" },
    },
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
      { id: "process", label: "Process steps", open: "Process:", close: "End process" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
    "process-card": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "service-card": "independent",
    "process-card": "independent",
    "blog-page": "independent",
  },

  domTemplate: {
    buttonSelector: "a.primary-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "inner-faq": "available",
    "service-card": "available",
    "process-card": "available",
    "blog-page": "available",
  },

  helpers: ["partials.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "service-card": "service-card.js",
    "process-card": "process-card.js",
    "blog-page": "blog-page.js",
  },
});
