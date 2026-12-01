/*
 * Eco Sphere Malaysia – ecosphereasia.com.my. (ecosphereasia.com has its own templates,
 * sites/ecosphereasia-com, from its own DOM.)
 *
 * Built from the pages the user pasted on 2026-12-01 (see docs/ecosphere-dom.md):
 *   Inner Page + Inner Page FAQ: LCA, EPD & product sustainability advisory in Singapore
 *     (replaces ~/abit/Eco Sphere/services/assurance-and-verification.html, used on 2026-11-30)
 *   Blog Page + Blog Page FAQ:   Malaysia NSRF sustainability reporting guide
 */
CLC.registry.registerSite({
  id: "ecosphereasia-com-my",
  label: "ecosphereasia.com.my",
  domain: "ecosphereasia.com.my",

  images: {
    basePath: "/images/",
  },

  // a.theme-btn.mt-4[rel=nofollow] > span (link and phone buttons).
  //   "Button: <link>"                    -> link
  //   "Call: label" / "Call for details"  -> tel:##phonecode##, "label: ##phone##"
  buttons: {
    link: { label: "Contact for Consultation", href: "/about-us/contact-us" },
    phone: { label: "Call for Service", href: "tel:##phonecode##", number: "##phone##" },
  },

  innerPage: {
    // Section backgrounds in DOM order, repeated (the CTA and the FAQ take a turn too).
    backgrounds: ["bg-color", ""],
    picture: { media: "(max-width: 440px)", width: 690, height: 450 },
    cardPicture: { media: "(max-width: 440px)", width: 515, height: 320 },
    // div.cta-sec right box.
    cta: { line: "Get Your", highlight: "Free Consultation", button: { label: "Contact Us Now", href: "/about-us/contact-us" } },
  },

  blogPage: {
    picture: { media: "(max-width: 440px)", width: 903, height: 400 },
    // The div.sec-cta default button (the phone): "Call Now: ##phone##".
    ctaPhoneLabel: "Call Now",
    // .sticky-sidebar. A "Sidebar: title | text" line replaces title / text.
    sidebar: {
      image: { src: "/images/featured/ecosphere-asia-logo.webp", alt: "EcoSphere CTA image" },
      title: "Need help with Malaysia NSRF reporting?",
      text: "##siteName## helps businesses prepare for NSRF and ESG reporting requirements.",
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // The card designs the app offers per section ("Section layout"); each turns the section's
  // sub-headings into its cards with these lines.
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Service cards", open: "Cards:", close: "End cards" },
        { id: "eco-cards", label: "Eco cards (dark)", open: "Eco cards:", close: "End eco cards" },
      { id: "steps", label: "Step cards", open: "Steps:", close: "End steps" },
      { id: "process", label: "Process cards", open: "Process:", close: "End process" },
      { id: "industries", label: "Industries cards", open: "Industries:", close: "End industries" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
    "step-card": { keepRepeatedText: true, keepImages: true },
    "process-card": { keepRepeatedText: true, keepImages: true },
    "common-card": { keepRepeatedText: true, keepImages: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "service-card": "independent",
    "step-card": "independent",
    "process-card": "independent",
    "common-card": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "inner-faq": "available",
    "service-card": "available",
    "step-card": "available",
    "process-card": "available",
    "common-card": "available",
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "service-card": "service-card.js",
    "step-card": "step-card.js",
    "process-card": "process-card.js",
    "common-card": "common-card.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
