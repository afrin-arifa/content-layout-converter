/*
 * Shivas Global – shivasglobal.com.
 *
 * Inner Page and Inner Page FAQ: the Inner Page DOM pasted on 2026-11-30
 * ("Green Palli Resort & Park", tests/fixtures/shivas-inner-reference.js).
 * Blog Page and Blog Page FAQ: the Bangla Blog Page DOM pasted the same day
 * (tests/fixtures/shivas-blog-reference.js). See docs/shivas-dom.md. Every
 * other component waits for its DOM (pending).
 */
CLC.registry.registerSite({
  id: "shivasglobal-com",
  label: "shivasglobal.com",
  domain: "shivasglobal.com",

  images: {
    basePath: "/images/",
  },

  innerPage: {
    // a.theme-btn.mt-4[rel=nofollow] > span.btn-inner. "Button: <link>" gives
    // label / href; "Call: label" / "Call for details" -> tel:##phonecode##,
    // "label: ##phone##". The hero gets the link button when it has none.
    buttons: {
      link: { label: "Book Your Stay", href: "/about-us/contact-us" },
      phone: { label: "Call For Online Booking", href: "tel:##phonecode##", number: "##phone##" },
    },
    // picture: mobile source "(max-width:440px)" (hero: + .webp source, .jpg img, eager), 690×450.
    picture: { media: "(max-width:440px)", width: 690, height: 450 },
    // .service-card picture 545×300 lazy.
    cardPicture: { width: 545, height: 300 },
    // Section backgrounds in turn (the CTA block and the FAQ take a turn too).
    backgrounds: ["bg-ash", ""],
  },

  blogPage: {
    // a.theme-btn.mt-4[rel=nofollow] > span.btn-inner, per page language (Bangla H1 -> bn).
    buttons: {
      bn: {
        link: { label: "অনলাইনে অর্ডার করুন", href: "/about-us/contact-us" },
        phone: { label: "পাইকারি দাম জানতে কল করুন", href: "tel:##phonecode##", number: "##phone-bn##" },
      },
      en: {
        link: { label: "Order Online", href: "/about-us/contact-us" },
        phone: { label: "Call for Wholesale Price", href: "tel:##phonecode##", number: "##phone##" },
      },
    },
    // picture.d-block.my-4 950×400; the article's mobile source has a space in media.
    picture: { articleMedia: "(max-width: 440px)", media: "(max-width:440px)", width: 950, height: 400 },
    // .sticky-sidebar. A "Sidebar: title | text" line replaces title / text.
    sidebar: {
      image: { src: "/images/shivasglobal-thumb-blog.webp", alt: "##siteName##" },
      bn: {
        title: "পাইকারি দামে মোবাইল এক্সেসরিজ চাই?",
        text: "##siteName-bn## সরবরাহ করে মানসম্মত মোবাইল এক্সেসরিজ বাল্ক অর্ডারে সাশ্রয়ী দামে।",
        contact: "যোগাযোগ করুন",
      },
      en: {
        title: "Need Mobile Accessories at Wholesale Price?",
        text: "##siteName## supplies quality mobile accessories in bulk at affordable prices.",
        contact: "Contact Us",
      },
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
