/*
 * Eco Sphere – ecosphereasia.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Inner Page + Inner Page FAQ: ~/abit/Eco Sphere/services/assurance-and-verification.html
 * No blog page in the folder, so the Blog Page stays pending. See docs/ecosphere-dom.md.
 */
CLC.registry.registerSite({
  id: "ecosphereasia-com",
  label: "ecosphereasia.com",
  domain: "ecosphereasia.com",

  images: {
    basePath: "/images/",
  },

  // a.theme-btn[rel=nofollow] > span. Link buttons mt-4, phone buttons mt-5 (as in the DOM).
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
    cardPicture: { media: "(max-width:440px)", width: 545, height: 380 },
    // div.cta-sec right box.
    cta: { line: "Get Your", highlight: "Free Consultation", button: { label: "Contact Us Now", href: "/about-us/contact-us" } },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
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
    buttonSelector: "a.theme-btn",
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
