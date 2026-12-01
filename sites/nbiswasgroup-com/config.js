/*
 * N Biswas Group – nbiswasgroup.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/N Biswas Group/service/poultry-farm.html
 *   Blog Page + Blog Page FAQ:   ~/abit/N Biswas Group/blog/upvc-roof-sheet-price.html
 * See docs/nbiswas-dom.md. Every other component waits for its DOM (pending).
 */
CLC.registry.registerSite({
  id: "nbiswasgroup-com",
  label: "nbiswasgroup.com",
  domain: "nbiswasgroup.com",

  images: {
    basePath: "/images/",
    bannerPath: "/images/banner/",
  },

  innerPage: {
    // a.btn.common-btn.mt-4[rel=nofollow]. "Call: label" -> tel:##phonecode##, "label: ##phone##".
    buttons: {
      link: { label: "Get A Free Quote", href: "/about-us/contact-us" },
      phone: { label: "Order Now", href: "tel:##phonecode##", number: "##phone##" },
    },
    // picture: mobile source "(max-width: 440px)" (hero: + .webp source, .jpg img, eager), 690×400.
    picture: { media: "(max-width: 440px)", width: 690, height: 400 },
    cardPicture: { media: "(max-width: 440px)", width: 545, height: 330 },
  },

  blogPage: {
    // a.btn.common-btn.mt-3[rel=nofollow]; the blog's phone link is tel:##phone##.
    buttons: {
      link: { label: "Request for Quotation", href: "/about-us/contact-us" },
      phone: { label: "Talk to a Consultant", href: "tel:##phone##", number: "##phone##" },
    },
    picture: { media: "(max-width: 440px)", width: 770, height: 430 },
    cardPicture: { media: "(max-width: 440px)", width: 545, height: 330 },
    // .sticky-sidebar. A "Sidebar: title | text" line replaces title / text.
    sidebar: {
      image: { src: "/images/n-biswas-group-thumb.webp", alt: "N-biswas group CTA image" },
      title: "uPVC Roofing Solutions",
      text: "Quality uPVC roof sheets with expert support and competitive pricing.",
      review: "https://maps.app.goo.gl/dHnD9vJ4VEPjRr6n9",
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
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
      { id: "cards", label: "Product cards", open: "Cards:", close: "End cards" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "product-card": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "product-card": "independent",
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
    "product-card": "available",
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "product-card": "product-card.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
