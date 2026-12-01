/*
 * Dr. Siraj – drsirajbd.com.
 *
 * Inner Page and Inner Page FAQ: the Inner Page DOM pasted on 2026-11-30
 * ("Fungal infection treatment in Bangladesh", tests/fixtures/drsiraj-inner-reference.js;
 * it replaced the earlier sirajbd-inr.html skeleton). Blog Page and Blog
 * Page FAQ: the Blog Page DOM pasted on 2026-11-30 ("Laser tattoo removal",
 * tests/fixtures/drsiraj-blog-reference.js). See docs/drsiraj-dom.md.
 * Every other component waits for its DOM (pending).
 */
CLC.registry.registerSite({
  id: "drsirajbd-com",
  label: "drsirajbd.com",
  domain: "drsirajbd.com",

  images: {
    basePath: "/images/",
  },

  innerPage: {
    // a.theme-btn.mt-4[rel=nofollow] with a plain label. "Button: <link>" gives
    // label / href; "Call: label" / "Call for details" -> tel:##phonecode##,
    // "label: ##phone##". The hero gets the link button when it has none.
    buttons: {
      link: { label: "Book An Appointment", href: "/about-me/contact-us" },
      phone: { label: "Consult with an Expert", href: "tel:##phonecode##", number: "##phone##" },
    },
    // picture 555×460: mobile source "(max-width: 440px)" (hero: + .webp source, .jpg img, eager).
    picture: { media: "(max-width: 440px)", width: 555, height: 460 },
    // Section backgrounds in turn (the FAQ takes one too).
    backgrounds: ["bg-green", "", "hexagon-bg", ""],
    // .treatments-card image (sirajbd-inr.html skeleton).
    treatmentImage: { width: 500, height: 300 },
  },

  blogPage: {
    // a.theme-btn[rel=nofollow]. "Button: <link>" gives label / href; "Call: label"
    // a phone button with the label as written. The article gets the phone button when it has none.
    buttons: {
      link: { label: "Book Appointment", href: "/about-me/contact-us" },
      phone: { label: "Book Appointment", href: "tel:##phonecode##" },
    },
    // 950×370; article: mobile + .webp source, .jpg img (eager); sections: mobile source, lazy.
    picture: { media: "(max-width: 440px)", width: 950, height: 370 },
    // .sticky-sidebar. A "Sidebar: title | text" line replaces title / text.
    sidebar: {
      image: { src: "/images/prof-dr-md-siraj-uddin-thumb.webp", alt: "Prof Dr Md Siraj Uddin image" },
      title: "Need Expert Advice?",
      text: "Get expert advice and a personalized assessment before starting treatment.",
      review: "https://maps.app.goo.gl/DKc1S1gYE9f9SHqh8",
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
    disclaimer: "##disclaimer-en##",
    cta: "##common-cta##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],
  cardTableLines: { open: "Treatments:", close: "End treatments" },

  // A section left without an image in the app (core/section-images.js) gets this line,
  // this site's no-image layout.
  sectionImageOff: { "inner-page": "Full width" },

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "treatments", label: "Treatment cards", open: "Treatments:", close: "End treatments" },
      { id: "steps", label: "Step cards", open: "Steps:", close: "End steps" },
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
