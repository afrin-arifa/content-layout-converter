/*
 * Hijaz Hajj Umrah – hijazhajjnumrah.com.
 *
 * Built from the abit folder on 2026-11-30 (the user asked to work from it):
 *   Blog Page + Blog Page FAQ: ~/abit/Hijaz Hajj/blog/government-vs-private-hajj-package-difference-bangla.html
 * The hajj-package pages are package layouts (tabbed accordions, day-by-day itinerary),
 * not a general Inner Page, so the Inner Page stays pending. See docs/hijaz-dom.md.
 */
CLC.registry.registerSite({
  id: "hijazhajjnumrah-com",
  label: "hijazhajjnumrah.com",
  domain: "hijazhajjnumrah.com",

  images: {
    basePath: "/images/",
  },

  blogPage: {
    // div.theme-btn.mt-3 > a. "Button: <link>" -> link (no rel); "Call: label" ->
    // tel:##phonecode## (rel=nofollow), "label: ##phone-bn##".
    buttons: {
      link: { label: "প্রি রেজিস্ট্রেশন করুন", href: "/hajj/hajj-pre-registration" },
      phone: { label: "হজ্জ পরামর্শ নিন", href: "tel:##phonecode##", number: "##phone-bn##" },
    },
    picture: { media: "(max-width: 440px)", width: 950, height: 400 },
    sidebar: {
      image: { src: "/images/featured/hijaz-hajj-umrah-ltd-thumb.webp", alt: "Hijaz Hajj Umrah Ltd.", width: 100, height: 110 },
      title: "সেরা হজ্জ ও উমরাহ প্যাকেজ বেছে নিন",
      text: "সাশ্রয়ী ও নির্ভরযোগ্য হজ্জ ও উমরাহ প্যাকেজ জানতে এখনই ফোন করুন।",
      review: "https://maps.app.goo.gl/nrcbYhmLTVQpKunf8",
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
    buttonSelector: ".theme-btn a",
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
