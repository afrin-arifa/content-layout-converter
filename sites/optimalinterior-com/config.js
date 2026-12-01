/*
 * Optimal Interior – optimalinterior.com.
 *
 * Built only from the supplied Optimal Interior DOM (docs/optimal-interior-dom.md):
 *   Inner Page + Inner Page FAQ  ~/abit/optimalinterior.com/service/artificial-turf-solution.html
 *   buttons, UL, OL, Table       ~/abit/optimalinterior.com/service/draf.html
 *
 * Blog Page, Left / Right / No Image, Blog FAQ and every card output type
 * stay PENDING (no DOM supplied).
 */
CLC.registry.registerSite({
  id: "optimalinterior-com",
  label: "optimalinterior.com",
  domain: "optimalinterior.com",

  images: {
    basePath: "/images/",
    bannerPath: "/images/banner/",
  },

  // Buttons exactly as written in the supplied DOM (a.cta-button, rel="nofollow").
  // In content: "Button: <link>" -> consultation (label / href from the link),
  // "Call for details" / "Button: Call …" -> phone.
  buttons: {
    consultation: { label: "Book a Free Consultation", href: "/about-us/contact-us", className: "cta-button mt-4" },
    phone: { label: "Call Us: ##phone##", href: "tel:##phone-code##", className: "cta-button mt-4" },
    // Centred phone button: <div class="text-center mt-5"> > a.cta-button
    centredPhone: { label: "Call Us: ##phone##", href: "tel:##phone-code##", className: "cta-button", wrapperClass: "text-center mt-5" },
  },

  innerPage: {
    // Hero (article) button when the content gives none: div.mt-5 > a.cta-button.
    heroButton: { label: "Get a Quotation", href: "/about-us/contact-us" },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // Inner Page: repeated text is kept and pasted <picture> / <img> stay in
  // their section as image blocks (banner, hero, cards, products).
  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Common cards", open: "Cards:", close: "End cards" },
      { id: "products", label: "Product cards", open: "Products:", close: "End products" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "product-card": { keepRepeatedText: true, keepImages: true },
  },

  // Every heading (H1–H6) starts its own independent section.
  sectionGrouping: {
    "inner-page": "independent",
    "product-card": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
    "inner-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.cta-button",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no Optimal Interior DOM supplied yet).
  components: {
    // service/artificial-turf-solution.html
    "inner-page": "available",
    // Card section embedded in the Inner Page DOM (same markup).
    "product-card": "available",
    ul: "available",
    ol: "available",
    table: "available",
    // Supplied FAQ DOM (.faq-questions / .accordion-box / .panel-group).
    "inner-faq": "available",
  },

  helpers: ["partials.js"],

  templates: {
    "inner-page": "inner-page.js",
    "product-card": "product-card.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
    "inner-faq": "inner-faq.js",
  },
});
