/*
 * Quick Knock Pest Control – pestcontrolbd.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/pestcontrolbd quick knock/service/commercial-pest-control.html
 *   Table (thead.bg-secondary.text-white) and the plain note blockquote: the
 *   same site's service/factories.html.
 * No blog page in the folder, so the Blog Page stays pending. See docs/pestcontrolbd-dom.md.
 */
CLC.registry.registerSite({
  id: "pestcontrolbd-com",
  label: "pestcontrolbd.com",
  domain: "pestcontrolbd.com",

  images: {
    basePath: "/images/",
  },

  // a.btn.common-btn.mt-3[rel=nofollow]. "Button: <link>" keeps its link and label
  // (a tel: link too); "Call: label" -> tel:##phonecode## with that label.
  buttons: {
    link: { label: "Book Pest Treatment", href: "/about-us/contact-us" },
    phone: { label: "Call Us", href: "tel:##phonecode##" },
  },

  innerPage: {
    picture: { media: "(max-width:440px)", width: 690, height: 400 },
    icon: { width: 150, height: 150 },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
    cta: "##common-cta-section##",
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
  },

  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.common-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "inner-faq": "available",
  },

  helpers: ["partials.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
  },
});
