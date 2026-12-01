/*
 * CTB Fashion (CTB Bag Manufacturer) – ctbinfo.com.
 *
 * Built from the abit folder on 2026-12-01 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/ctbinfo/product/office-bags.html (product page)
 *   Blog Page + Blog Page FAQ:   ~/abit/ctbinfo/blog/wholesale-bag-price-bangla.html (Bangla blog)
 * See docs/ctbinfo-dom.md. Every other component waits for its DOM (pending).
 */
CLC.registry.registerSite({
  id: "ctbinfo-com",
  label: "ctbinfo.com",
  domain: "ctbinfo.com",

  // Its Inner Page DOM has no section-with-image layout: only the first section has an image
  // (the app offers no per-section choice there).
  sectionImageChoice: { "inner-page": "first" },

  images: {
    basePath: "/images/",
  },

  innerPage: {
    // a.main-btn[rel=nofollow] > span. "Call: label" -> tel:##phonecode##, "label: ##phone##".
    buttons: {
      link: { label: "Request a Wholesale Quote", href: "/about-us/contact-us" },
      phone: { label: "Call Now", href: "tel:##phonecode##", number: "##phone##" },
    },
    // Hero picture: mobile source "(max-width: 440px)" + .webp source + .jpg img (eager), 690×450.
    picture: { media: "(max-width: 440px)", width: 690, height: 450 },
    // .bag-card: a.bag-preview > img (510×510, lazy) + h3.bag-title + a.bag-btn.
    card: { width: 510, height: 510, button: { label: "Get Price Quote", href: "##wpphone##" } },
  },

  blogPage: {
    buttons: {
      link: { label: "পাইকারি দাম জানুন", href: "/about-us/contact-us" },
      phone: { label: "কল করুন", href: "tel:##phonecode##", number: "##phone-bn##" },
    },
    picture: { media: "(max-width: 440px)", width: 770, height: 350 },
    // .sticky-sidebar. A "Sidebar: title | text" line replaces title / text.
    sidebar: {
      image: { src: "/images/ctb-bag-manufacturer-logo.svg", alt: "##siteName##" },
      title: "পাইকারি ব্যাগ অর্ডার করতে চান?",
      text: "##siteName-bn## আপনার প্রয়োজন অনুযায়ী কাস্টম ও পাইকারি ব্যাগ উৎপাদনের নির্ভরযোগ্য অংশীদার।",
      review:
        "https://www.google.com/maps/place/Ctb-Fashion/@23.7257801,90.4387613,995m/data=!3m1!1e3!4m8!3m7!1s0x3755b9005c59d0f1:0xa1a8bb88659a1c7a!8m2!3d23.7257801!4d90.4387613!9m1!1b1!16s%2Fg%2F11xrxf_nw8!5m1!1e1?entry=ttu&g_ep=EgoyMDI2MTAyOC4wIKXMDSoASAFQAw%3D%3D",
    },
  },

  placeholders: {
    productModal: "##product-modal##",
    relatedWidgets: "##related-widgets##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Product cards", open: "Cards:", close: "End cards" },
      { id: "process", label: "Process cards", open: "Process:", close: "End process" },
      { id: "grid", label: "Grid (2 columns)", open: "Grid:", close: "End grid" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "product-card": { keepRepeatedText: true, keepImages: true },
    "process-card": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "product-card": "independent",
    "process-card": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.main-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "inner-faq": "available",
    "product-card": "available",
    "process-card": "available",
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "product-card": "product-card.js",
    "process-card": "process-card.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
