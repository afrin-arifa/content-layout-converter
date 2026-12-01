/*
 * Sangen – sangenbd.com.
 *
 * Blog Page, Common Card, UL / OL / Table and Blog FAQ: the supplied Bangla
 * blog DOM. Inner Page, Inner Page FAQ, Step Card and Service Card: the Inner
 * Page DOM pasted on 2026-11-30 ("Study in Europe"). See docs/sangen-dom.md.
 * Only components whose DOM has been supplied are available; everything
 * else stays pending (Left / Right / No Image layouts, other cards).
 */
CLC.registry.registerSite({
  id: "sangenbd-com",
  label: "sangenbd.com",
  domain: "sangenbd.com",

  images: {
    basePath: "/images/",
    bannerPath: "/images/banner/",
  },

  // Buttons from the DOM (a.slider-btn). label/href are the defaults.
  buttons: {
    // "Button: <link>" – e.g. <a href="/about-us/contact-us" ...>ফ্রি কাউন্সেলিং নিন</a>
    link: {
      label: "ফ্রি কাউন্সেলিং নিন",
      href: "/about-us/contact-us",
      className: "slider-btn mt-2",
    },
    // "Call for details" / "Call: label" – <a href="tel:##phone##" ...>{label} ##phone-bn##</a>
    phone: {
      label: "কাউন্সেলরের সঙ্গে কথা বলুন:",
      href: "tel:##phone##",
      number: "##phone-bn##",
      className: "slider-btn mt-2",
    },
  },

  // Inner Page (DOM pasted on 2026-11-30, "Study in Europe from Bangladesh").
  // Labels, hrefs and placeholders exactly as written in that DOM – it uses
  // both ##phonecode## (section buttons) and ##phone-code## (the CTA).
  innerPage: {
    buttons: {
      // a.theme-btn > span; "Button: <link>" overrides (hero: the DOM's button).
      link: { label: "Get Counseling", href: "/about-us/contact-us" },
      // "Call for details" / "Call: label" -> "label ##phone##".
      phone: { label: "Get Counseling:", href: "tel:##phonecode##", number: "##phone##" },
    },
    // Section backgrounds in turn (the CTA, review and FAQ take a turn too).
    backgrounds: ["common-bg", ""],
    // .destination-card picture and its wave image, as in the DOM.
    destinations: {
      media: "(max-width: 440px)",
      width: 545,
      height: 330,
      wave: { src: "/images/wave-img.svg", alt: "Wave Image", width: 545, height: 70 },
    },
    // div.home-page-cta. A "CTA: title | highlight | description" line replaces
    // title / highlight / description; the buttons are always these two.
    cta: {
      title: "Start Your",
      highlight: "Study Abroad Journey",
      description:
        "Get expert guidance for university admission, visa processing, scholarships and career planning — all in one place with Sangen Edu Ltd.",
      buttons: [
        { label: "Book a Free Consultation", href: "/about-us/contact-us/" },
        { label: "Get Counseling: ##phone##", href: "tel:##phone-code##" },
      ],
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // Inner Page: a list item / paragraph is kept even when the same text
  // appeared earlier (the DOM repeats subjects across cards, e.g. "Physics"),
  // and pasted <picture> / <img> stay in their section as image blocks.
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
      { id: "cards", label: "Common cards", open: "Cards:", close: "End cards" },
      { id: "steps", label: "Step cards", open: "Steps:", close: "End steps" },
      { id: "destinations", label: "Destination cards", open: "Destinations:", close: "End destinations" },
      { id: "stories", label: "Story cards", open: "Stories:", close: "End stories" },
      { id: "subjects", label: "Subject list", open: "Subjects:", close: "End subjects" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "step-card": { keepRepeatedText: true, keepImages: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
  },

  // Every heading (H1–H6) starts its own independent <section>.
  sectionGrouping: {
    "blog-page": "independent",
    "inner-page": "independent",
    "step-card": "independent",
    "service-card": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
    "inner-faq": "independent",
    "blog-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.slider-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no Sangen DOM supplied for them).
  components: {
    "blog-page": "available",
    "common-card": "available",
    "inner-page": "available",
    // Card sections of the Inner Page DOM (.step-card, .destination-card).
    "step-card": "available",
    "service-card": "available",
    // Lists / tables from the supplied DOM (ul.ul-style-dark,
    // .table-responsive > table.table.table-bordered; OL written plain).
    ul: "available",
    ol: "available",
    table: "available",
    // faq-box accordion from the Sangen DOM (new-index.html; the Bangla blog's
    // <section> + .accordion.mt-5 wrapper).
    "inner-faq": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js", "partials-inner.js"],

  templates: {
    "blog-page": "blog-page.js",
    "common-card": "common-card.js",
    "inner-page": "inner-page.js",
    "step-card": "step-card.js",
    "service-card": "service-card.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
    "inner-faq": "inner-faq.js",
    "blog-faq": "blog-faq.js",
  },
});
