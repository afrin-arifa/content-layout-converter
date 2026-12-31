/*
 * Assure Group – assuregroupbd.com.
 *
 * Built only from the supplied Assure Group Inner Page DOM ("Modern kitchen
 * interior design in Dhaka, Bangladesh", tests/fixtures/assure-inner-reference.js,
 * docs/assure-group-dom.md). The Inner Page FAQ uses the Bootstrap accordion
 * embedded in that same DOM.
 *
 * UL / OL / Table: the supplied Assure Group list and table structures
 * (ul.ul-style-dark, ol.ul-style-dark, .table-responsive >
 * table.table.table-bordered with th.align-middle on the last header cell),
 * through the shared renderers.
 *
 * Product Card: the supplied card section ("Complete kitchen interior design
 * and execution services in Dhaka": .interior-card cards).
 *
 * Process Card: the supplied process section ("Our kitchen interior design
 * process": .process-card cards).
 *
 * Left / Right / No Image and the other card output types
 * (Service / Step / Common Card) stay PENDING (no DOM supplied).
 */
CLC.registry.registerSite({
  id: "assuregroupbd-com",
  label: "assuregroupbd.com",
  domain: "assuregroupbd.com",

  images: {
    basePath: "/images/",
  },

  // a.slider-btn.d-inline-block (rel="nofollow").
  //   "Button: <link>"                    -> link button
  //   "Call for details" / "Call: label"  -> phone button (tel:##phone##)
  //   "Spacing: mt-N" right before a button sets its margin class
  buttons: {
    link: { label: "Get a Quote", href: "/about-us/contact-us" },
    phone: { label: "Call for Service: ##phone##", href: "tel:##phone##", number: "##phone##" },
  },

  innerPage: {
    /*
     * Every top-level content section has an image. Its image is, in order:
     *   1. a pasted <picture> / <img> or an "Image: slug | alt" line,
     *   2. this map – key: the section heading's slug (placeholders such as
     *      ##siteName## left out), value: the image path or
     *      { src, srcset, alt },
     *   3. /images/{heading-slug}.webp.
     * Card sections ("Cards:") use their card images and take a section
     * image only from 1 or 2.
     *
     * The paths below are the heading-based names for the sections the DOM
     * has no image for. They were NOT found on assuregroupbd.com (HTTP 404,
     * checked 2026-11-17) and must be uploaded, or replaced here with an
     * existing image (docs/assure-group-dom.md → Images).
     */
    sectionImages: {
      "kitchen-interior-design-cost-in-bangladesh": "/images/kitchen-interior-design-cost-in-bangladesh.webp",
      "small-kitchen-interior-design-for-dhaka-apartments": "/images/small-kitchen-interior-design-for-dhaka-apartments.webp",
      "new-kitchen-interior-vs-kitchen-renovation": "/images/new-kitchen-interior-vs-kitchen-renovation.webp",
      "kitchen-interior-design-ideas": "/images/kitchen-interior-design-ideas.webp",
      "our-kitchen-interior-design-process": "/images/our-kitchen-interior-design-process.webp",
      "why-choose-for-kitchen-interior-design": "/images/why-choose-for-kitchen-interior-design.webp",
      "start-planning-your-kitchen-interior-with-us": "/images/start-planning-your-kitchen-interior-with-us.webp",
      "faqs-about-kitchen-interior-design": "/images/faqs-about-kitchen-interior-design.webp",
    },
  },

  blogPage: {
    picture: { media: "(max-width:440px)", width: 910, height: 400 },
    buttons: {
      link: { label: "আমাদের সাথে যোগাযোগ করুন!", href: "/about-us/contact-us" },
      phone: { label: "ফ্ল্যাট বুক করুন: ##phone-bn##", href: "tel:##phone##", number: "##phone-bn##" },
    },
    faq: {
      accordion: "accordion pr-lg-0 mt-3",
      accordionId: "accordionExample",
      questionTag: "h3",
      questionClass: "mb-0",
      openFirst: true,
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // Inner Page: repeated text is kept and pasted <picture> / <img> stay in
  // their section as image blocks (hero, image rows, cards).
  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // A section left without an image in the app (core/section-images.js): heading + text.
  // Its images are real files listed per heading: a ticked section keeps the image this site picks.
  sectionImageNames: "site",
  sectionImageOff: { "inner-page": "Full width" },

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Product cards", open: "Cards:", close: "End cards" },
      { id: "process", label: "Process cards", open: "Process:", close: "End process" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true, keepBareBlockquotes: true, keepListBreaks: true, skipNestedLists: true },
    "blog-faq": { keepRepeatedText: true, keepImages: true, keepBareBlockquotes: true, skipNestedLists: true },
    // Product Card: each card's pasted <picture> stays with that card.
    "product-card": { keepRepeatedText: true, keepImages: true },
    "process-card": { keepRepeatedText: true },
  },

  // Every heading (H1–H6) starts its own independent section.
  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
    "product-card": "independent",
    "process-card": "independent",
  },

  domTemplate: {
    buttonSelector: "a.slider-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "inner-faq": "available",
    ul: "available",
    ol: "available",
    table: "available",
    // The supplied .interior-card section.
    "product-card": "available",
    // The supplied .process-card section.
    "process-card": "available",
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
    "product-card": "product-card.js",
    "process-card": "process-card.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
