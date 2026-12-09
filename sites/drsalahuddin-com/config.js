/*
 * Dr. Salahuddin – drsalahuddin.com.
 *
 * Blog Page and Blog Page FAQ: the Blog Page DOM pasted on 2026-11-30
 * ("Neonatal jaundice in newborns", tests/fixtures/salahuddin-blog-reference.js).
 * Inner Page and Inner Page FAQ: the Inner Page DOM pasted the same day ("Child
 * constipation treatment", tests/fixtures/salahuddin-inner-reference.js).
 * See docs/salahuddin-dom.md. Every other component waits for its DOM (pending).
 */
CLC.registry.registerSite({
  id: "drsalahuddin-com",
  // Its Bangla Blog Page keeps bn-font on every FAQ box (~/abit/dr. salauddin/blog/child-choking-first-aid-bangla.html).
  faqBanglaFont: "always",
  label: "drsalahuddin.com",
  domain: "drsalahuddin.com",

  images: {
    basePath: "/images/",
  },

  blogPage: {
    // a.main-btn.white.d-inline-block.mt-N[rel=nofollow] with the label as written.
    // "Call: label" / "Call for details" -> tel:##phone##; "Button: <link>" -> its link.
    // The article gets the phone button when it has none.
    buttons: {
      link: { label: "Consult with Doctor", href: "/about-us/contact-us" },
      phone: { label: "Consult with Doctor", href: "tel:##phone##" },
    },
    // picture 930×350; mobile source "(max-width: 440px)" with type (article: + .webp source, .jpg img, eager).
    picture: { media: "(max-width: 440px)", width: 930, height: 350 },
    // .sticky-sidebar. A "Sidebar: title | text" line replaces title / text.
    sidebar: {
      image: { src: "/images/featured/prof-dr-salahuddin-mahmud-photo.webp", alt: "Prof. Dr. Salahuddin Mahmud image" },
      title: "Need Expert Child Care?",
      text: "Consult ##siteName##'s pediatric specialists for early assessment and treatment guidance.",
      review: "https://maps.app.goo.gl/LKMVJVJRQuGuiVf86",
    },
    // A Bangla page's sidebar title / text (a "Sidebar: title | text" line replaces them).
    sidebarBn: {
      title: "শিশুর জন্য বিশেষজ্ঞ পরামর্শ প্রয়োজন?",
      text: "শিশুর সমস্যার শুরুতেই সঠিক মূল্যায়ন ও চিকিৎসা পরামর্শের জন্য ##siteName##-এর শিশু বিশেষজ্ঞের সাথে যোগাযোগ করুন।",
    },
  },

  innerPage: {
    // a.main-btn.mt-4[rel=nofollow] with the label as written. The hero gets the phone button when it has none.
    buttons: {
      link: { label: "Consult Now!", href: "/about-us/contact-us" },
      phone: { label: "Consult with the Doctor: ##phone##", href: "tel:##phone##" },
    },
    // picture: source (-sm.webp, "(max-width: 440px)", type) + img 635×450.
    picture: { media: "(max-width: 440px)", width: 635, height: 450 },
    // Section backgrounds in turn (the FAQ takes one too).
    backgrounds: ["bg-green", ""],
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
    disclaimer: "##disclaimer-en##",
    // The Inner Page DOM writes the disclaimer with a capital D.
    innerDisclaimer: "##Disclaimer-en##",
    cta: "##common-cta-section##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page", "blog-page"],

  // A section left without an image in the app (core/section-images.js) gets this line,
  // this site's no-image layout.
  sectionImageOff: { "inner-page": "Full width" },

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Info boxes", open: "Cards:", close: "End cards" },
    ],
  },

  parsing: {
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
  },

  sectionGrouping: {
    "blog-page": "independent",
    "blog-faq": "independent",
    "inner-page": "independent",
    "inner-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.main-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no DOM for them yet).
  components: {
    "blog-page": "available",
    "blog-faq": "available",
    "inner-page": "available",
    "inner-faq": "available",
  },

  helpers: ["partials-blog.js", "partials-inner.js"],

  templates: {
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
  },
});
