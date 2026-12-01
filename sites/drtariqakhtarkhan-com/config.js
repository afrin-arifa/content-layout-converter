/*
 * Dr. Tariq Akhtar Khan – drtariqakhtarkhan.com.
 *
 * Blog Page and Blog Page FAQ: the Blog Page DOM pasted on 2026-11-30
 * ("Rectal pain: Common causes, symptoms, diagnosis and treatment in
 * Bangladesh", tests/fixtures/drtariq-blog-reference.js). Inner Page and
 * Inner Page FAQ: the Inner Page DOM pasted the same day ("Tenesmus treatment
 * in Bangladesh", tests/fixtures/drtariq-inner-reference.js), which also gives
 * the Service Card (.service-box), UL and OL. See docs/drtariq-dom.md.
 * Every other component waits for its DOM (pending).
 */
CLC.registry.registerSite({
  id: "drtariqakhtarkhan-com",
  label: "drtariqakhtarkhan.com",
  domain: "drtariqakhtarkhan.com",

  images: {
    basePath: "/images/",
  },

  blogPage: {
    // div.mt-4 > a.main-btn[rel=nofollow] + the arrow icon. "Button: <link>"
    // gives label / href; "Call: label" / "Call for details" the phone button
    // ("label: ##phone##"). The article gets the link button when it has none.
    buttons: {
      link: { label: "Book an Appointment", href: "/about-us/contact-us" },
      phone: { label: "Consult with the Doctor", href: "tel:##phone##", number: "##phone##" },
      arrow: { src: "/images/theme-icon/main-btn-arrow.svg", alt: "Main Button Arrow Icon", width: 10, height: 16 },
    },
    // picture.d-block.mb-4: 930×402, mobile source "-sm" (article image eager, the rest lazy).
    picture: { media: "(max-width:440px)", width: 930, height: 402 },
    // .sticky-sidebar. A "Sidebar: title | text" line replaces title / text.
    sidebar: {
      image: { src: "/images/featured/dr-tariq-akhtar-khan-thumb.webp", alt: "Dr. Tariq Akhtar Khan CTA image" },
      title: "Get Expert Colorectal Care",
      text: "Get the right diagnosis and treatment from an experienced colorectal surgeon.",
      review: "https://maps.app.goo.gl/DCgr8gBta9xSDE4S8",
    },
  },

  innerPage: {
    // div.mt-4 > a.main-btn + arrow, as on the Blog Page; the Inner Page's phone
    // link is tel:##phonecode##. The hero gets the phone button when it has none.
    buttons: {
      link: { label: "Book an Appointment", href: "/about-us/contact-us" },
      phone: { label: "Call for Appointment", href: "tel:##phonecode##", number: "##phone##" },
      arrow: { src: "/images/theme-icon/main-btn-arrow.svg", alt: "Main Button Arrow Icon", width: 10, height: 16 },
    },
    // .img-box > picture 690×450: the hero's source has a space in media and
    // type="image/webp"; a section's has neither (as in the DOM).
    picture: { heroMedia: "(max-width: 440px)", media: "(max-width:440px)", width: 690, height: 450 },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
    disclaimer: "##disclaimer-en##",
  },

  // Blog Page: text repeated later is kept, pasted pictures stay where they are.
  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],
  cardTableLines: { open: "Services:", close: "End services" },

  // A section left without an image in the app (core/section-images.js) gets this line,
  // this site's no-image layout.
  sectionImageOff: { "inner-page": "Full width" },

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "services", label: "Service cards", open: "Services:", close: "End services" },
    ],
  },

  parsing: {
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
  },

  // Every heading (H1–H6) starts its own section; "Numbered:" groups deeper ones.
  sectionGrouping: {
    "blog-page": "independent",
    "blog-faq": "independent",
    "inner-page": "independent",
    "inner-faq": "independent",
    "service-card": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
  },

  domTemplate: {
    buttonSelector: "a.main-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no DOM supplied for them yet).
  components: {
    "blog-page": "available",
    "blog-faq": "available",
    "inner-page": "available",
    "inner-faq": "available",
    // From the Inner Page DOM: its .service-box grid and ul.check-item lists
    // (no <ol> in any DOM: ol.check-item, the user's choice).
    "service-card": "available",
    ul: "available",
    ol: "available",
    // The table DOM pasted on 2026-11-30 (the Blog Page's table markup).
    table: "available",
  },

  helpers: ["partials-blog.js", "partials-inner.js"],

  templates: {
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "service-card": "service-card.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
  },
});
