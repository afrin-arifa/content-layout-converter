/*
 * For a Place to Live – foraplacetolive.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Blog Page + Blog Page FAQ: ~/abit/For a Place to Live/blog/smart-home-devices-for-renters.html
 * The folder has only city pages besides the blogs, so the Inner Page stays pending.
 * See docs/placetolive-dom.md.
 */
CLC.registry.registerSite({
  id: "foraplacetolive-com",
  label: "foraplacetolive.com",
  domain: "foraplacetolive.com",

  images: {
    basePath: "/images/",
  },

  blogPage: {
    // a.btn-default.mt-2[rel=nofollow]. "Call: label" -> tel:##phone##, "label: ##phone##".
    buttons: {
      link: { label: "Contact Our Experts", href: "/about-us/contact-us" },
      phone: { label: "Call for Rent", href: "tel:##phone##", number: "##phone##" },
    },
    picture: { media: "(max-width:440px)", width: 750, height: 350 },
    cta: { button: { label: "Contact Our Experts", href: "/about-us/contact-us" } },
    sidebar: {
      title: "Need Smart Rental Housing in Houston?",
      text: "Find comfortable Houston housing for students and professionals with useful amenities and convenient locations.",
      review: "https://maps.app.goo.gl/yGZ1Q152ZFvfEpTu7",
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  parsing: {
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
  },

  sectionGrouping: {
    "blog-page": "independent",
    "blog-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.btn-default",
    imageBasePath: "/images/",
  },

  components: {
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js"],

  templates: {
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
