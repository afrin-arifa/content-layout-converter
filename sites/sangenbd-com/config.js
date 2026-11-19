/*
 * Sangen – sangenbd.com (Bangla blog).
 *
 * Built from the supplied Sangen Bangla blog DOM (see docs/sangen-dom.md).
 * Only components whose DOM has been supplied are available; everything
 * else stays pending (Left / Right / No Image layouts, other cards).
 */
CLC.registry.registerSite({
  id: "sangenbd-com",
  label: "sangenbd.com",
  domain: "sangenbd.com",

  images: {
    basePath: "/images/",
    bannerPath: "/images/banner/",
  },

  // Buttons from the DOM (a.slider-btn). label/href are the defaults.
  buttons: {
    // "Button: <link>" – e.g. <a href="/about-us/contact-us" ...>ফ্রি কাউন্সেলিং নিন</a>
    link: {
      label: "ফ্রি কাউন্সেলিং নিন",
      href: "/about-us/contact-us",
      className: "slider-btn mt-2",
    },
    // "Call for details" / "Call: label" – <a href="tel:##phone##" ...>{label} ##phone-bn##</a>
    phone: {
      label: "কাউন্সেলরের সঙ্গে কথা বলুন:",
      href: "tel:##phone##",
      number: "##phone-bn##",
      className: "slider-btn mt-2",
    },
  },

  // Inner Page (study-abroad/china/anhui-normal-university.html). Labels,
  // hrefs and placeholders exactly as written in that DOM – it uses both
  // ##phone-code## and ##phonecode##, each kept where the DOM has it.
  innerPage: {
    buttons: {
      // a.theme-btn > span (hero / sections); "Button: <link>" overrides.
      link: { label: "Check Your Eligibility", href: "/about-us/contact-us" },
      // "Call for details" / "Call: label" in a section.
      phone: { label: "Get Counseling:", href: "tel:##phone-code##", number: "##phone##" },
      // Phone CTA centred under a card row (a.slider-btn).
      cardsPhone: { href: "tel:##phonecode##", number: "##phone##" },
    },
    // div.home-page-cta. A "CTA: title | highlight | description" line replaces
    // title / highlight / description; the buttons are always these two.
    cta: {
      title: "Planning to",
      highlight: "Study Abroad?",
      description:
        "Talk to ##siteName## about your academic profile, preferred course and scholarship plan. We can check the available route before you start the application.",
      buttons: [
        { label: "Book a Free Consultation", href: "/about-us/contact-us/" },
        { label: "Get Counseling: ##phone##", href: "tel:##phone-code##" },
      ],
    },
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // Inner Page: a list item / paragraph is kept even when the same text
  // appeared earlier (the DOM repeats subjects across cards, e.g. "Physics"),
  // and pasted <picture> / <img> stay in their section as image blocks.
  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
  },

  // Every heading (H1–H6) starts its own independent <section>.
  sectionGrouping: {
    "blog-page": "independent",
    "inner-page": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
    "inner-faq": "independent",
    "blog-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.slider-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no Sangen DOM supplied for them).
  components: {
    "blog-page": "available",
    "common-card": "available",
    "inner-page": "available",
    // Lists / tables from the supplied DOM (ul.ul-style-dark,
    // .table-responsive > table.table.table-bordered; OL written plain).
    ul: "available",
    ol: "available",
    table: "available",
    // faq-box accordion from the Sangen DOM (new-index.html; the Bangla blog's
    // <section> + .accordion.mt-5 wrapper).
    "inner-faq": "available",
    "blog-faq": "available",
  },

  helpers: ["partials.js", "partials-inner.js"],

  templates: {
    "blog-page": "blog-page.js",
    "common-card": "common-card.js",
    "inner-page": "inner-page.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
    "inner-faq": "inner-faq.js",
    "blog-faq": "blog-faq.js",
  },
});
