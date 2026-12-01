/*
 * Dr. Tarafder – drtarafderent.com
 *
 * Settings shared by several templates. The HTML lives in templates/*.js
 * and partials.js; see docs/dr-tarafder-dom.md for the original DOM each
 * template reproduces.
 *
 * `components` records which output types this website has:
 *   "available"   – the website has this component (template listed below).
 *   "unavailable" – the website has no such component (never generated).
 *   (not listed)  – pending: waiting for its original HTML DOM.
 */
CLC.registry.registerSite({
  id: "dr-tarafder",
  label: "drtarafderent.com",
  domain: "drtarafderent.com",

  // Its Inner Page DOM has no section-with-image layout: only the first section has an image
  // (the app offers no per-section choice there).
  sectionImageChoice: { "inner-page": "first" },

  images: {
    basePath: "/images/",
  },

  // Buttons copied from the original DOM. `label` / `href` are the defaults
  // for a "Button:" paragraph without its own text or link.
  buttons: {
    // Inner Page: "Book Appointment" button (inr.html hero).
    book: {
      label: "Book Appointment",
      href: "/about-me/contact-us",
      className: "theme-btn mt-5",
      arrowAlt: "Diagonal arrow Icon",
    },
    // Inner Page: phone CTA (inr.html), used for "Call for details".
    phone: {
      label: "Start Your Treatment: ##phone##",
      href: "tel:##phonecode##",
      className: "theme-btn",
      arrowAlt: "Diagonal arrow icon",
    },
    // Blog Page: appointment button (Bangla blog sources).
    blogBook: {
      label: "এ্যাপয়ন্টমেন্ট বুক করুন",
      href: "/about-me/contact-us",
      className: "theme-btn mt-2",
      arrowAlt: "Diagonal arrow Icon",
    },
    // Blog Page: phone CTA that ends the article (Bangla blog sources).
    blogPhone: {
      label: "ডাক্তারের পরামর্শ নিন: ##phone-bn##",
      href: "tel:##phonecode##",
      className: "theme-btn mt-2",
      arrowAlt: "Diagonal arrow Icon",
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
    ctaSection: "##cta-sec##",
    disclaimer: "##disclaimer-bn##",
  },

  // Every heading (H1–H6) starts its own independent section in the page
  // layouts: an H3 is never grouped inside the H2 above it. Content belongs
  // to the nearest heading above it.
  sectionGrouping: {
    "inner-page": "independent",
    "blog-page": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
    // Keeps a FAQ heading that has no intro paragraph.
    "inner-faq": "independent",
    "blog-faq": "independent",
  },

  // DOM Template mode: which element in a pasted template is the button.
  domTemplate: {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  },

  components: {
    "inner-page": "available",
    "blog-page": "available",
    "service-card": "available",
    "common-card": "available",
    "process-card": "available",
    "product-card": "unavailable",
    "step-card": "unavailable",
    // Standard output (core/list-table-renderers.js); no custom DOM supplied.
    ul: "available",
    ol: "available",
    table: "available",
    // FAQ markup from inr.html / the blog source (also used inside the pages).
    "inner-faq": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js"],

  // mode id -> file in templates/.
  templates: {
    "inner-page": "inner-page.js",
    "blog-page": "blog-page.js",
    "service-card": "service-card.js",
    "common-card": "common-card.js",
    "process-card": "process-card.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
    "inner-faq": "inner-faq.js",
    "blog-faq": "blog-faq.js",
  },
});
