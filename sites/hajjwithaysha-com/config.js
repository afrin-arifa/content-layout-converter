/*
 * Hajj with Aysha – hajjwithaysha.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/hajj-with-aysha/umrah/umrah.html
 * No blog page in the folder, so the Blog Page stays pending. See docs/aysha-dom.md.
 */
CLC.registry.registerSite({
  id: "hajjwithaysha-com",
  label: "hajjwithaysha.com",
  domain: "hajjwithaysha.com",
  blogBanglaClass: false,
  // Accept the commonly pasted misspelling as this site's own domain.
  domainAliases: ["hajjwithayesha.com"],
  linkRules: {
    ownDomains: ["hajjwithayesha.com"],
  },

  images: {
    basePath: "/images/",
  },

  // a.theme-btn[.mt-4][rel=nofollow] > span.content > span.text + span.circle (arrow icon).
  //   "Button: <link>"                    -> link
  //   "Call: label" / "Call for details"  -> tel:##phonecode##, "label: ##phone##"
  buttons: {
    link: { label: "Get Umrah Packages", href: "/about-us/contact-us" },
    phone: { label: "Talk to Our Team", href: "tel:##phonecode##", number: "##phone##" },
  },

  innerPage: {
    // Section backgrounds when no "Background:" line names one (the source's first three, in turn).
    backgrounds: ["package-bg", "islamic-pattern", ""],
    faqBackground: "shape-bg",
    // Picture masks: the hero mask-style-one; image rows in turn unless a "Mask:" line names one.
    heroMask: "one",
    masks: ["two", "three", "four", "five", "six", "seven"],
    picture: { media: "(max-width: 440px)", width: 690, height: 583 },
    icon: { width: 48, height: 48 },
    cta: { call: "Request for Book", button: { label: "Request a Booking", href: "/about-us/contact-us" } },
  },

  blogPage: {
    // The Blog Page uses the Inner Page's theme-button and picture conventions.
    buttons: {
      spacing: "mt-3",
      link: { label: "হজ প্যাকেজ বুক করুন", href: "/about-us/contact-us" },
      phone: { label: "হজ পরামর্শ নিন", href: "tel:##phonecode##", number: "##phone-bn##" },
    },
    picture: { media: "(max-width: 440px)", width: 690, height: 583 },
    sidebar: {
      image: { src: "/images/step-by-step-guidance.webp", alt: "হজ ও উমরাহর প্রস্তুতি", width: 110, height: 110 },
      title: "হজ ও উমরাহর প্রস্তুতি নিন",
      text: "হজ ও উমরাহ প্যাকেজ, প্রশিক্ষণ ও ভ্রমণ প্রস্তুতি সম্পর্কে জানতে ##siteName-bn##-এর সঙ্গে যোগাযোগ করুন।",
      review: "https://maps.app.goo.gl/6WoGJEcTPdqUcsrHA",
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Service cards", open: "Cards:", close: "End cards" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true, keepBareBlockquotes: true },
    "inner-faq": { keepRepeatedText: true },
    "blog-faq": { keepRepeatedText: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "blog-page": "independent",
    "inner-faq": "independent",
    "blog-faq": "independent",
    "service-card": "independent",
  },

  domTemplate: {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "blog-page": "available",
    "inner-faq": "available",
    "blog-faq": "available",
    "service-card": "available",
  },

  helpers: ["partials.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "blog-page": "blog-page.js",
    "inner-faq": "inner-faq.js",
    "blog-faq": "blog-faq.js",
    "service-card": "service-card.js",
  },
});
