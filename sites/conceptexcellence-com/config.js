/*
 * Concept Excellence – conceptexcellence.com.
 *
 * Built only from the supplied Concept Excellence Inner Page DOM
 * (~/abit/Conceptexcellence/service-pages/manpower-jeddah/apartments-for-sale.html,
 * 469 lines, see docs/concept-excellence-dom.md). The Inner Page FAQ and the
 * UL / OL output types use the markup embedded in that same DOM
 * (.accordion > .faq-box, ul.checked, ol.checked).
 *
 * Blog Page + Blog FAQ: the supplied Concept Excellence Blog Page DOM
 * ("How to hire skilled manpower for construction projects in Jeddah",
 * tests/fixtures/concept-blog-reference.js). Its comparison table is used
 * only inside the Blog Page.
 *
 * Table: no Concept Excellence table DOM was supplied, so it is the shared
 * table renderer's standard output (core/list-table-renderers.js), as for
 * Dr. Tarafder. No website-specific table classes are invented.
 *
 * Left / Right / No Image and every card output type stay PENDING (no DOM
 * supplied).
 */
CLC.registry.registerSite({
  id: "conceptexcellence-com",
  label: "conceptexcellence.com",
  domain: "conceptexcellence.com",

  images: {
    basePath: "/images/",
  },

  // a.primary-btn with the DOM's icon span; every DOM button has rel="nofollow".
  //   "Button: <link>"            -> link (envelopes icon)
  //   "Call for details" / "Call: label" -> phone (phone icon)
  buttons: {
    link: { label: "Request a Quote", href: "/about-us/contact-us", icon: "fa-solid fa-envelopes" },
    phone: { label: "Call Us: ##phone##", href: "tel:##phone-code##", icon: "fa-solid fa-phone-arrow-right", number: "##phone##" },
  },

  innerPage: {
    // Hero button when the content gives none (the DOM's hero button).
    heroButton: { label: "Request a Quote", href: "/about-us/contact-us" },
    // Section backgrounds in DOM order, repeated: bg-gold, plain, service-sec, plain.
    backgrounds: ["bg-gold", "", "service-sec", ""],
  },

  blogPage: {
    // Blog buttons as in the Blog Page DOM: a.primary-btn.mt-3 + icon span.
    buttons: {
      link: { label: "Discuss Your Requirement", href: "/about-us/contact-us", icon: "fa-solid fa-envelope" },
      phone: { label: "Call Us: ##phone##", href: "tel:##phone-code##", icon: "fa-solid fa-phone-volume", number: "##phone##" },
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // Inner Page: repeated text is kept and pasted <picture> / <img> stay in
  // their section as image blocks (hero, image rows, service cards).
  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page", "service-card"],

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Service cards", open: "Cards:", close: "End cards" },
    ],
  },

  // Process Card: "Step 01." text runs become the site's numbered process list.
  stepRuns: { modes: ["process-card"], open: "Steps:", close: "End steps" },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
    "process-card": { keepRepeatedText: true, keepImages: true },
  },

  // Every heading (H1–H6) starts its own independent section.
  sectionGrouping: {
    "inner-page": "independent",
    "service-card": "independent",
    "process-card": "independent",
    "inner-faq": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
  },

  domTemplate: {
    buttonSelector: "a.primary-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no Concept Excellence DOM supplied).
  components: {
    "inner-page": "available",
    // The FAQ / lists embedded in the Inner Page DOM.
    "inner-faq": "available",
    ul: "available",
    // The supplied Blog Page DOM.
    "blog-page": "available",
    "blog-faq": "available",
    ol: "available",
    // Standard shared table output; no custom DOM supplied.
    table: "available",
    // Card sections embedded in the Inner Page DOM.
    "service-card": "available",
    "process-card": "available",
  },

  helpers: ["partials.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
    "service-card": "service-card.js",
    "process-card": "process-card.js",
  },
});
