/*
 * Sampan Resort – sampanresort.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Blog Page + Blog Page FAQ: ~/abit/Sampan/blog/dhaka-coxs-bazar-train-service-bn.html (Bangla blog)
 * The folder has no inner page, so the Inner Page stays pending. See docs/sampan-dom.md.
 */
CLC.registry.registerSite({
  id: "sampanresort-com",
  label: "sampanresort.com",
  domain: "sampanresort.com",

  images: {
    basePath: "/images/",
  },

  blogPage: {
    // a.btn.common-btn.mt-2[rel=nofollow]. "Button: <link>" keeps its link (an http(s)
    // link opens in a new tab); "Call: label" -> tel:##phone##, "label: ##phone-bn##".
    buttons: {
      link: { label: "আজই রুম বুক করুন", href: "/resort/sampan-resort-cox-bazar" },
      phone: { label: "কল করুন", href: "tel:##phone##", number: "##phone-bn##" },
    },
    picture: { media: "(max-width: 440px)", width: 770, height: 430 },
    sidebar: {
      image: { src: "/images/sampan-blog-thumb.webp", alt: "##siteName##" },
      title: "কক্সবাজারে সেরা হোটেল খুঁজছেন?",
      text: "##siteName-bn##–এ বুক করুন এবং উপভোগ করুন স্বাচ্ছন্দ্যময় অবস্থান।",
      review: "https://maps.app.goo.gl/6MJYmtBTVxyNu81F6",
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
    buttonSelector: "a.common-btn",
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
