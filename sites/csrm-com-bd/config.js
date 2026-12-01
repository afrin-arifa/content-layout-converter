/*
 * CSRM – csrm.com.bd.
 *
 * Built only from the supplied CSRM Inner Page DOM
 * (~/abit/csrm/service/bulk-rebar-supply.html, 509 lines, see
 * docs/csrm-dom.md). The Inner Page FAQ, UL and Table output types use the
 * markup embedded in that same DOM (.accordion > .faq-box, ul.theme-list,
 * .table-responsive > table.table.table-bordered.table-striped >
 * thead.thead-color – the shared renderer's own classes). OL: no CSRM OL in
 * the DOM; the shared OL output (ol.theme-list) is kept available.
 *
 * Blog Page + Blog Page FAQ: the supplied CSRM Bangla Blog Page DOM
 * (~/abit/csrm/blog/international-standard-rod-bangla.html, 448 lines).
 *
 * Left / Right / No Image and every card output type stay PENDING (no DOM
 * supplied).
 */
CLC.registry.registerSite({
  id: "csrm-com-bd",
  label: "csrm.com.bd",
  domain: "csrm.com.bd",

  images: {
    basePath: "/images/",
  },

  // a.theme-btn (rel="nofollow") + the DOM's inline SVG arrow.
  //   "Button: <link>"                    -> link button
  //   "Call for details" / "Call: label"  -> phone button (tel:##phone##)
  buttons: {
    link: { label: "Contact Us", href: "/about-us/contact-us" },
    phone: { label: "Contact Us Today: ##phone##", href: "tel:##phone##", number: "##phone##" },
  },

  innerPage: {
    // Section backgrounds in DOM order, alternating: dark-bg, plain, …
    backgrounds: ["dark-bg", ""],
  },

  blogPage: {
    // Blog buttons as in the Blog Page DOM: a.theme-btn.black + SVG arrow.
    buttons: {
      link: { label: "CSRM রড সম্পর্কে জানুন", href: "/about-us/contact-us" },
      phone: { label: "যোগাযোগ করুন: ##phone-bn##", href: "tel:##phone-code##", number: "##phone-bn##" },
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // Inner Page: repeated text is kept and pasted <picture> / <img> stay in
  // their section as image blocks (hero, image rows, product cards).
  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // A section left without an image in the app (core/section-images.js) gets this line.
  sectionImageOff: { "inner-page": "Full width", "blog-page": "Full width" },

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Common cards", open: "Cards:", close: "End cards" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "common-card": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
  },

  // Every heading (H1–H6) starts its own independent section.
  sectionGrouping: {
    "inner-page": "independent",
    "common-card": "independent",
    "inner-faq": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
  },

  domTemplate: {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no CSRM DOM supplied).
  components: {
    "inner-page": "available",
    // Card section embedded in the Inner Page DOM (same markup).
    "common-card": "available",
    "inner-faq": "available",
    ul: "available",
    ol: "available",
    table: "available",
    // The supplied Bangla Blog Page DOM.
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "common-card": "common-card.js",
    "inner-faq": "inner-faq.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
