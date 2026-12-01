/*
 * GTM Consultancy – gtmconsultancybd.com.
 *
 * Inner Page and Inner Page FAQ: the Inner Page DOM pasted on 2026-11-30
 * ("Professional business advisory services in Bangladesh",
 * tests/fixtures/gtm-inner-reference.js). Blog Page and Blog Page FAQ: the Blog
 * Page DOM pasted the same day (tests/fixtures/gtm-blog-reference.js). See
 * docs/gtm-dom.md. Every other component waits for its DOM (pending).
 */
CLC.registry.registerSite({
  id: "gtmconsultancybd-com",
  label: "gtmconsultancybd.com",
  domain: "gtmconsultancybd.com",

  images: {
    basePath: "/images/",
  },

  innerPage: {
    // a.theme-btn.mt-4[rel=nofollow] > span.icon + span.btn-text. "Button: <link>"
    // gives label / href; "Call: label" / "Call for details" -> tel:##phonecode##,
    // "label: ##phone##". The hero gets the link button when it has none.
    buttons: {
      link: { label: "Book a Consultation", href: "/about-us/contact-us" },
      phone: { label: "Talk to an Advisor", href: "tel:##phonecode##", number: "##phone##" },
    },
    // picture 690×450: mobile source "(max-width: 440px)" (hero: + .webp source, .jpg img, eager).
    picture: { media: "(max-width: 440px)", width: 690, height: 450 },
    // .service-card picture 545×300 lazy (its mobile source without the space).
    cardPicture: { media: "(max-width:440px)", width: 545, height: 300 },
    // Section backgrounds in turn (the CTA block takes none; the FAQ is plain).
    backgrounds: ["digital-sec", "", "bg-offer", ""],
    // div.cta-sec box text: "CTA: line | highlight" replaces it.
    cta: { line: "Need Digital", highlight: "Business Solutions?" },
  },

  blogPage: {
    // a.theme-btn.mt-4[rel=nofollow] > span.icon + span.btn-text. The article gets the link button when it has none.
    buttons: {
      link: { label: "Get A Compliance Support", href: "/about-us/contact-us" },
      phone: { label: "Talk To Our Expert", href: "tel:##phonecode##", number: "##phone##" },
    },
    // picture.img-box.d-block 950×400 (the article's mobile source has no space in media).
    picture: { articleMedia: "(max-width:440px)", media: "(max-width: 440px)", width: 950, height: 400 },
    // .sticky-sidebar. A "Sidebar: title | text" line replaces title / text.
    sidebar: {
      image: { src: "/images/gtm-consultancy-logo-thumb.webp", alt: "GTM Consultancy CTA image" },
      title: "Get Compliance Support",
      text: "Stay on top of company registration, tax and VAT compliance in Bangladesh.",
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // A section left without an image in the app (core/section-images.js) gets this line,
  // this site's no-image layout.
  sectionImageOff: { "inner-page": "Full width" },

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Service cards", open: "Cards:", close: "End cards" },
      { id: "process", label: "Process cards", open: "Process:", close: "End process" },
      { id: "industries", label: "Industries", open: "Industries:", close: "End industries" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no DOM for them yet).
  components: {
    "inner-page": "available",
    "inner-faq": "available",
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials-inner.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
