/*
 * AB Power Engineering – abpowerbd.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/AB Power/service and solution/switchgear-installation.html
 *   Blog Page + Blog Page FAQ:   ~/abit/AB Power/blog/solar-panel-price-bangla.html (Bangla blog)
 * See docs/abpower-dom.md. Every other component waits for its DOM (pending).
 */
CLC.registry.registerSite({
  id: "abpowerbd-com",
  label: "abpowerbd.com",
  domain: "abpowerbd.com",

  images: {
    basePath: "/images/",
  },

  innerPage: {
    // a.btn.common-btn.mt-4[rel=nofollow]. "Button:" keeps its link and label
    // (tel: links too); "Call: label" -> tel:##phonecode##, "label: ##phone##".
    buttons: {
      link: { label: "Get a Free Quote", href: "/about-us/contact-us" },
      phone: { label: "Call for Service", href: "tel:##phonecode##", number: "##phone##" },
    },
    picture: { media: "(max-width: 440px)", width: 690, height: 450 },
    card: { width: 480, height: 300 },
  },

  blogPage: {
    // a.btn.common-btn.mt-3[rel=nofollow]; Bangla labels; the number is ##phone-bn##.
    buttons: {
      link: { label: "আজই যোগাযোগ করুন !", href: "/about-us/contact-us" },
      phone: { label: "ফোন করুন", href: "tel:##phonecode##", number: "##phone-bn##" },
    },
    picture: { media: "(max-width:440px)", width: 770, height: 350 },
    cta: { call: "কল করুন" },
    sidebar: {
      image: { src: "/images/abpowerbd-thumb-blog.webp", alt: "##siteName##" },
      title: "আজই সোলারে সেভিং শুরু করুন",
      text: "বিদ্যুৎ বিল কমাতে আমাদের বিশেষজ্ঞদের সাথে এখনই কথা বলুন।",
      review: "https://maps.app.goo.gl/fjq9SaxiGKX4NPpE9",
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
    cta: "##common-cta##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page", "blog-page"],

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
    "service-card": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "service-card": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.common-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "inner-faq": "available",
    "service-card": "available",
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "service-card": "service-card.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
