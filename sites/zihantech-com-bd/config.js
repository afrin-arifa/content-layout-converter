/*
 * Zihan Tech – zihantech.com.bd.
 *
 * Built only from the supplied Zihan Tech Blog Page DOMs
 * (~/abit/Zihan Tech/, docs/zihantech-dom.md):
 *   Blog Page demo DOM (pasted 2026-11-18, "এএসি ব্লক কি?…")  the complete Bangla
 *                                   Blog Page – the reference (tests/fixtures/zihantech-blog-reference.js);
 *                                   it updates blog/what-is-aac-block-bn.html (img 830×350,
 *                                   sidebar ##phone-bn##, no review count)
 *   zihantech-blog.html             the English Blog Page skeleton (empty headings):
 *                                   its wrapper (no "bn"), phone button and sidebar
 *   blog/draf-bn.html               the Bangla skeleton (same layout, "bn" wrapper)
 *
 * Blog Page FAQ: the FAQ <section> of that DOM (Bootstrap .accordion > .card).
 * UL / Table: the DOM's ul.checked and .table-responsive.mt-3 > table.data-table.
 *
 * Inner Page + Inner Page FAQ: the Inner Page DOM pasted on 2026-11-18
 * ("Biomass pellet machines supplier in Bangladesh"; innerPage below,
 * partials-inner.js, tests/fixtures/zihantech-inner-reference.js).
 *
 * Left / Right / No Image, OL (no <ol> in any DOM) and the card output types
 * stay PENDING (the inner page's service cards are part of the Inner Page).
 */
CLC.registry.registerSite({
  id: "zihantech-com-bd",
  label: "zihantech.com.bd",
  domain: "zihantech.com.bd",

  images: {
    basePath: "/images/",
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  /*
   * Inner Page: the Inner Page DOM pasted on 2026-11-18 ("Biomass pellet
   * machines supplier in Bangladesh", /products/biomass-pellet-machine;
   * tests/fixtures/zihantech-inner-reference.js).
   */
  innerPage: {
    /*
     * Content sections in turn (hero and CTA not counted; the service-card
     * section and the FAQ are): background + image side, from the DOM –
     * bg-light / plain alternate; sides as the DOM's image sections
     * (1 left, 4 right, 6 left, 8 right), the DOM's imageless sections
     * (3, 5, 7) given the side that best alternates. "Image left:" /
     * "Image right:" in a section overrides its side.
     */
    sectionStyles: [
      { className: "bg-light", image: "left" },
      { className: "", image: "right" },
      { className: "bg-light", image: "left" },
      { className: "", image: "right" },
      { className: "bg-light", image: "right" },
      { className: "", image: "left" },
      { className: "bg-light", image: "right" },
      { className: "", image: "right" },
    ],

    // Heading classes, from the DOM: h1 none; h2 none in an image row,
    // "large-heading mb-4" full width; h3–h6 "mb-4"; FAQ h2 "large-heading".
    headingClasses: { h2Row: "", h2Full: "large-heading mb-4", deeper: "mb-4", faq: "large-heading" },

    /*
     * a.themeBtn[rel=nofollow]: label + <i>, "mt-4" in a section (none in the hero).
     *   "Button: <link>"                     -> link (fa-regular fa-message)
     *   "Call for details" / "Call: label"   -> tel:##phone## (fa-solid fa-phone-volume)
     * A label with ##phone## also gets the phone icon (the DOM's "Call for Inquiry: ##phone##").
     */
    buttons: {
      spacing: "mt-4",
      link: { label: "Request for Quotation", href: "/about-us/contact-us" },
      phone: { label: "Call Us Now!", href: "tel:##phone##" },
      icons: { link: "fa-regular fa-message", phone: "fa-solid fa-phone-volume", whatsapp: "fa-brands fa-whatsapp" },
    },

    // Row picture: picture (no class) > source (max-width: 400px, webp) + img 690×650, lazy except the hero.
    picture: { media: "(max-width: 400px)", width: 690, height: 650 },

    // "Cards:" section: .text-center (h2 + intro) + .row.justify-content-center.mt-5
    // > .col-lg-4.col-md-6 > .service-card; picture 480×355 (max-width: 440px).
    card: { media: "(max-width: 440px)", width: 480, height: 355 },

    // "CTA:" section: .cta-section, its three buttons and thumb image (500×430) from the DOM.
    cta: {
      buttons: [
        { label: "Call Us Now!", href: "tel:##phone##", icon: "fa-solid fa-phone-volume", className: "themeBtn mr-4 mb-4" },
        { label: "WhatsApp!", href: "https://wa.me/##phone##", icon: "fa-brands fa-whatsapp", className: "themeBtn mr-4 mb-4" },
        { label: "Get a Quote", href: "/about-us/contact-us", icon: "fa-solid fa-envelope", className: "themeBtn mb-4" },
      ],
      image: { src: "/images/biomass-pellet-machines-cta.webp", alt: "Biomass pellet machines CTA", width: 500, height: 430 },
    },

    // FAQ: .text-center.mb-5 > h2.large-heading + .accordion-box > .accordion#accordionExample > .card (h3.mb-0).
    faq: { accordionId: "accordionExample", questionClass: "mb-0" },

    /*
     * Every hero / content section has an image, in order:
     *   1. a pasted <picture> / <img> / "Image: slug | alt" line (in the image column);
     *   2. sectionImages – key: the heading's slug (placeholders left out), or a
     *      Bangla heading's text; value { src, srcset, alt, width, height };
     *   3. the next fallbackImages entry not yet on the page.
     * Cards and the CTA use 1–2 (a card without one has no .service-img; the
     * CTA falls back to cta.image). All paths checked on
     * https://www.zihantech.com.bd (HTTP 200) on 2026-11-18.
     */
    sectionImages: {
      // The DOM's own pictures.
      "biomass-pellet-machines-supplier-in-bangladesh": { src: "/images/biomass-pellet-machines-supplier-in-bangladesh.webp", srcset: "/images/biomass-pellet-machines-supplier-in-bangladesh-sm.webp", alt: "Biomass pellet machines supplier in Bangladesh", width: 690, height: 650 },
      "comprehensive-biomass-pellet-production-solutions": { src: "/images/comprehensive-biomass-pellet-production-solutions.webp", srcset: "/images/comprehensive-biomass-pellet-production-solutions-sm.webp", alt: "Comprehensive biomass pellet production solutions", width: 690, height: 550 },
      "raw-materials-suitable-for-biomass-pellet-production": { src: "/images/raw-materials-suitable-for-biomass-pellet-production.webp", srcset: "/images/raw-materials-suitable-for-biomass-pellet-production-sm.webp", alt: "Raw materials suitable for biomass pellet production", width: 690, height: 650 },
      "installation-setup-and-technical-support": { src: "/images/production-line-installation-and-setup.webp", srcset: "/images/production-line-installation-and-setup-sm.webp", alt: "Production line installation and setup", width: 690, height: 650 },
      "why-choose": { src: "/images/reliable-industrial-machinery-after-sales-support.webp", srcset: "/images/reliable-industrial-machinery-after-sales-support-sm.webp", alt: "Reliable industrial machinery after sales support", width: 690, height: 650 },
      // Added for the DOM's imageless sections (from the site's biomass pages).
      // From /resources/blog/biomass-pellet-machine-cost-and-roi.
      "biomass-pellet-machines": { src: "/images/zihan-tech-biomass-pellet-production-solutions.webp", srcset: "/images/zihan-tech-biomass-pellet-production-solutions-sm.webp", alt: "Zihan Tech biomass pellet production solutions", width: 830, height: 350 },
      "biomass-pellet-machine-price-in-bangladesh": { src: "/images/biomass-pellet-machine-cost-by-production-capacity.webp", srcset: "/images/biomass-pellet-machine-cost-by-production-capacity-sm.webp", alt: "Biomass pellet machine cost by production capacity", width: 830, height: 350 },
      // From /products/biomass-pellet.
      "applications-of-biomass-pellets": { src: "/images/biomass-pellets-for-industrial-fuel.webp", srcset: "/images/biomass-pellets-for-industrial-fuel-sm.webp", alt: "Biomass pellets and briquettes for industrial fuel use", width: 690, height: 650 },
      // The DOM's service-card thumbs.
      "raw-material-handling-system": { src: "/images/biomass-raw-material-handling-thumb.webp", srcset: "/images/biomass-raw-material-handling-thumb-sm.webp", alt: "Raw material handling system", width: 480, height: 355 },
      "biomass-crusher-hammer-mill": { src: "/images/biomass-crusher-hammer-mill-thumb.webp", srcset: "/images/biomass-crusher-hammer-mill-thumb-sm.webp", alt: "Biomass crusher / Hammer mill", width: 480, height: 355 },
      "drying-system": { src: "/images/biomass-drying-system-thumb.webp", srcset: "/images/biomass-drying-system-thumb-sm.webp", alt: "Drying system", width: 480, height: 355 },
      "biomass-pellet-machine-mill": { src: "/images/biomass-pellet-mill-thumb.webp", srcset: "/images/biomass-pellet-mill-thumb-sm.webp", alt: "Biomass pellet machine/mill", width: 480, height: 355 },
      "cooling-system": { src: "/images/biomass-cooling-system-thumb.webp", srcset: "/images/biomass-cooling-system-thumb-sm.webp", alt: "Cooling system", width: 480, height: 355 },
      "screening-system": { src: "/images/biomass-screening-system-thumb.webp", srcset: "/images/biomass-screening-system-thumb-sm.webp", alt: "Screening system", width: 480, height: 355 },
    },

    // General Zihan Tech pictures, for headings without an entry above (each used once per page).
    fallbackImages: [
      { src: "/images/zihan-tech.webp", srcset: "/images/zihan-tech-sm.webp", alt: "About Zihan Tech", width: 690, height: 650 }, // /about-us
      { src: "/images/zihan-tech-block-services.webp", srcset: "/images/zihan-tech-block-services-sm.webp", alt: "Key services offered by Zihan Tech", width: 690, height: 550 }, // /about-us
      { src: "/images/strategic-partnership-with-dongyue-machinery-group.webp", srcset: "/images/strategic-partnership-with-dongyue-machinery-group-sm.webp", alt: "Strategic partnership with DONGYUE Machinery Group", width: 690, height: 650 }, // /service-area/chittagong
      { src: "/images/key-services-for-aac-block-and-panel-production.webp", srcset: "/images/key-services-for-aac-block-and-panel-production-sm.webp", alt: "Key services for AAC block and panel production", width: 690, height: 650 }, // /service-area/chittagong
      { src: "/images/production-capacity-and-plant-overview.webp", srcset: "/images/production-capacity-and-plant-overview-sm.webp", alt: "Production capacity & plant overview", width: 690, height: 550 }, // /products/auto-brick-machinery
      { src: "/images/block-production-service.webp", srcset: "/images/block-production-service-sm.webp", alt: "Block production service in Bangladesh", width: 690, height: 450 }, // /services
    ],
  },

  blogPage: {
    /*
     * a.themeBtn[rel=nofollow]: label + <i class="fa-solid …">, per language
     * (Bangla: what-is-aac-block-bn.html; English: zihantech-blog.html).
     *   "Button: <link>"                    -> link (fa-envelope)
     *   "Call for details" / "Call: label"  -> phone (fa-mobile-screen)
     * The article gets `article` when it has no button (as in each DOM).
     */
    buttons: {
      bn: {
        link: { label: "বিস্তারিত জানুন", href: "/about-us/contact-us", icon: "fa-solid fa-envelope" },
        phone: { label: "সরাসরি কল:", href: "tel:##phonecode##", number: "##phone-bn##", icon: "fa-solid fa-mobile-screen" },
        article: "link",
      },
      en: {
        link: { label: "Get A Quote", href: "/about-us/contact-us", icon: "fa-solid fa-envelope" },
        phone: { label: "Call for Consultation!", href: "tel:##phone##", number: "##phone##", icon: "fa-solid fa-mobile-screen" },
        article: "phone",
      },
    },

    // picture.d-block.mb-4 > source (mobile, no type) + img 830×350; lazy except the article's.
    picture: { className: "d-block mb-4", media: "(max-width:440px)", width: 830, height: 350 },

    /*
     * Every content section has an image (the FAQ has none, as in the DOM):
     *   1. a pasted <picture> / <img> / "Image: slug | alt" line, where pasted;
     *   2. sectionImages – key: the heading text for a Bangla heading, else
     *      its slug; value { src, srcset, alt };
     *   3. defaultImages – the demo DOM's pictures: `article` (its featured
     *      picture, not lazy) for the article, `section` (lazy) for every other.
     * 2 and 3 go after the section's first paragraph (where the DOM has them).
     * All paths checked on https://www.zihantech.com.bd (HTTP 200) on 2026-11-18.
     */
    sectionImages: {},
    defaultImages: {
      article: { src: "/images/aac-block-benefits-construction.webp", srcset: "/images/aac-block-benefits-construction-sm.webp", alt: "নির্মাণ কাজে এএসি ব্লকের সুবিধা" },
      section: { src: "/images/aac-block-main-features.webp", srcset: "/images/aac-block-main-features-sm.webp", alt: "এএসি ব্লকের প্রধান বৈশিষ্ট্য" },
    },

    // ul.checked[.count-md-2 | .count-lg-2] ("Columns: 2" / "Columns: lg-2" before the list).
    // A pasted <ol> keeps its tag, without a class (no <ol> in the DOM).
    list: { ulClass: "checked", olClass: "" },

    // .table-responsive.mt-3 > table.table.table-bordered.data-table > thead (no class).
    table: { wrapperClass: "table-responsive mt-3", tableClass: "table table-bordered data-table", theadClass: "" },

    // FAQ <section>: h2.text-center + .accordion-box > .accordion#accordionExample > .card.
    faq: { headingClass: "text-center", accordionId: "accordionExample" },

    // Sidebar (.col-md-10.col-lg-4.mt-4.mt-lg-0), verbatim from each DOM.
    // The Bangla heading / text are the AAC block page's: change them per page here.
    sidebar: {
      bn: [
        "<div class=\"col-md-10 col-lg-4 mt-4 mt-lg-0\">",
        "    <div class=\"sticky-sidebar\">",
        "        <div class=\"sidebar-widget\">",
        "            <div class=\"profile-area\">",
        "                <img src=\"/images/zihantech-thumb-blog.webp\" alt=\"##siteName##\" width=\"80\" height=\"80\" />",
        "                <div class=\"profile-content\">",
        "                    <div class=\"small-heading\">এএসি ব্লক কি? আধুনিক নির্মাণে সম্পূর্ণ ধারণা</div>",
        "                </div>",
        "            </div>",
        "            <p>এএসি ব্লক আধুনিক নির্মাণে দ্রুত জনপ্রিয় হয়ে উঠছে।</p>",
        "            <a href=\"tel:##phonecode##\" rel=\"nofollow\">",
        "                <img src=\"/images/icons/phone.svg\" class=\"mb-2 mr-2\" alt=\"কল করুন\" width=\"18\" height=\"18\" />",
        "                ##phone-bn##",
        "            </a>",
        "            <a href=\"/about-us/contact-us\" class=\"main-btn\" rel=\"nofollow\">যোগাযোগ করুন</a>",
        "            <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/kT3fu746QD2t6T8C6\"",
        "                class=\"d-flex sidebar-review justify-content-center\">",
        "                <img src=\"/images/icons/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\" />",
        "                <div class=\"rating ml-5\">",
        "                    <p><strong>গুগল রিভিউ</strong></p>",
        "                    <div class=\"d-flex align-items-center\">",
        "                        <p class=\"h2 font-weight-bold mr-3\">##review-avg##</p>",
        "                        <div class=\"review-star\">",
        "                            <img src=\"/images/icons/review-star-small.svg\" alt=\"Review Star\" width=\"78\" height=\"14\" />",
        "                        </div>",
        "                    </div>",
        "                </div>",
        "            </a>",
        "            <a href=\"/products\">জনপ্রিয় পণ্য দেখুন</a>",
        "        </div>",
        "    </div>",
        "</div>",
      ],
      en: [
        "<div class=\"col-md-10 col-lg-4 mt-4 mt-lg-0\">",
        "    <div class=\"sticky-sidebar\">",
        "        <div class=\"sidebar-widget\">",
        "            <div class=\"profile-area\">",
        "                <img src=\"/images/zihantech-thumb-blog.webp\" alt=\"##siteName##\" width=\"80\" height=\"80\" />",
        "                <div class=\"profile-content\">",
        "                    <div class=\"small-heading\">Need earthquake-safe materials?</div>",
        "                </div>",
        "            </div>",
        "            <p>",
        "                AAC is a smart choice for seismic zones, offering lightweight strength and flexibility to improve safety",
        "                and performance during earthquakes.",
        "            </p>",
        "            <a href=\"tel:##phonecode##\" rel=\"nofollow\"><img src=\"/images/icons/phone.svg\" class=\"mb-2 mr-2\" alt=\"Call for Appointment\" width=\"18\" height=\"18\" />",
        "                ##phone##",
        "            </a>",
        "            <a href=\"/about-us/contact-us\" class=\"main-btn\" rel=\"nofollow\">Contact Us</a>",
        "            <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/kT3fu746QD2t6T8C6\"",
        "                class=\"d-flex sidebar-review justify-content-center\">",
        "                <img src=\"/images/icons/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\" />",
        "                <div class=\"rating ml-5\">",
        "                    <p><strong>GOOGLE REVIEW</strong></p>",
        "                    <div class=\"d-flex align-items-center\">",
        "                        <p class=\"h2 font-weight-bold mr-3\">##review-avg##</p>",
        "                        <div class=\"review-star\">",
        "                            <img src=\"/images/icons/review-star-small.svg\" alt=\"Review Star\" width=\"78\" height=\"14\" />",
        "                            <span>##review-count## Reviews</span>",
        "                        </div>",
        "                    </div>",
        "                </div>",
        "            </a>",
        "            <a href=\"/products\">Popular Products</a>",
        "        </div>",
        "    </div>",
        "</div>",
      ],
    },
  },

  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // A section left without an image in the app (core/section-images.js): heading + text.
  // Its images are real files listed per heading: a ticked section keeps the image this site picks.
  sectionImageNames: "site",
  sectionImageOff: { "inner-page": "Full width", "blog-page": "Full width" },

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Service cards", open: "Cards:", close: "End cards" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "blog-faq": { keepRepeatedText: true },
  },

  // Every heading (H1–H6) starts its own independent section.
  sectionGrouping: {
    "inner-page": "independent",
    "service-card": "independent",
    "inner-faq": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
    ul: "independent",
    table: "independent",
  },

  domTemplate: {
    buttonSelector: "a.themeBtn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no Zihan Tech DOM supplied).
  components: {
    // The Inner Page DOM (pasted 2026-11-18) and its FAQ section.
    "inner-page": "available",
    // Card section embedded in the Inner Page DOM (same markup).
    "service-card": "available",
    "inner-faq": "available",
    "blog-page": "available",
    "blog-faq": "available",
    ul: "available",
    table: "available",
  },

  helpers: ["partials-inner.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "service-card": "service-card.js",
    "inner-faq": "inner-faq.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
    ul: "ul.js",
    table: "table.js",
  },
});
