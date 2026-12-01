/*
 * Eco Sphere – ecosphereasia.com (Singapore). Its own HTML, from the Inner Page the user
 * pasted on 2026-12-01 ("Sustainability and ESG advisory services in Singapore";
 * docs/ecosphereasia-com-dom.md). ecosphereasia.com.my has its own templates
 * (sites/ecosphereasia-com-my).
 */
CLC.registry.registerSite({
  id: "ecosphereasia-com",
  label: "ecosphereasia.com",
  domain: "ecosphereasia.com",

  images: {
    basePath: "/images/",
  },

  // a.theme-btn.mt-4[rel=nofollow] > span.
  //   "Button: <link>"                    -> link
  //   "Call: label" / "Call for details"  -> tel:##phonecode##, "label: ##phone##"
  buttons: {
    link: { label: "Request Advisory Support", href: "/about-us/contact-us" },
    phone: { label: "Request ESG Consultation", href: "tel:##phonecode##", number: "##phone##" },
  },

  innerPage: {
    picture: { media: "(max-width: 440px)", width: 690, height: 450 },
    // The services slider: the small label above its heading.
    featuredTitle: "EcoSphere",
    // div.cta-sec / section.cta-sec right box.
    cta: { line: "Get Your", highlight: "Free Consultation", button: { label: "Contact Us Now", href: "/about-us/contact-us" } },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // The card design the app offers per section ("Section layout").
  sectionLayouts: {
    "inner-page": [{ id: "cards", label: "Service cards (slider)", open: "Cards:", close: "End cards" }],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "service-card": "independent",
  },

  domTemplate: {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "inner-faq": "available",
    "service-card": "available",
  },

  helpers: ["partials.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "service-card": "service-card.js",
  },
});
