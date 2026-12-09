/*
 * Trendy Furniture Ltd – trendyfurnitureltd.com.
 *
 * Built only from the DOMs the user pastes (docs/trendy-furniture-dom.md). So far:
 *   Blog Page + Blog Page FAQ: the Blog Page DOM pasted on 2026-11-19
 *     ("Top 10 furniture brands in Bangladesh", tests/fixtures/trendy-blog-reference.js);
 *     blogPage below, partials-blog.js.
 *
 *   Inner Page + Inner Page FAQ: the Inner Page DOM pasted on 2026-11-19
 *     ("Modern apartment interior design in Dhaka, Bangladesh",
 *     tests/fixtures/trendy-inner-reference.js); innerPage below, partials-inner.js.
 *
 *   UL: ul.theme-list (both DOMs). Table: the Inner Page DOM's table (the
 *     Blog Page DOM has none) – innerPage.list / innerPage.table.
 *
 *   Office Inner Page, pasted 2026-12-02 ("Custom office interior design in
 *     Dhaka, Bangladesh", tests/fixtures/trendy-office-reference.js): its service
 *     cards title in h3.small-heading (cards.titleTag, now for every service card),
 *     its text-only workplace cards ("Text cards:", the Common Card output type),
 *     its process cards (as before), the commercial page's numbered steps
 *     ("Numbered steps:", the Step Card output type), its CTA ("CTA" line, innerPage.cta) and its pictures.
 *
 * The image layouts, OL and the other card output types stay PENDING until
 * their DOM is pasted.
 */
(function () {
  // Picture entries: { src, srcset, alt[, webp, width, height] } (930×400 unless given).
  const img = (name, alt) => ({ src: `/images/${name}.webp`, srcset: `/images/${name}-sm.webp`, alt });
  // Inner Page entries are 690×450 (rows) / 510×350 (cards) – the page's sizes below.

  CLC.registry.registerSite({
    id: "trendyfurnitureltd-com",
    label: "trendyfurnitureltd.com",
    domain: "trendyfurnitureltd.com",

    images: {
      basePath: "/images/",
    },

    placeholders: {
      relatedWidgets: "##related-widgets##",
    },

    innerPage: {
      /*
       * Sections in turn (the hero not counted; the FAQ is): background + image
       * side. From the DOM: bg-color / plain alternate, and its image rows put
       * the image right on bg-color, left on plain. "Image left" / "Image right"
       * in a section overrides its side.
       */
      sectionStyles: [
        { className: "bg-color", image: "right" },
        { className: "", image: "left" },
      ],

      /*
       * a.theme-btn[.mt-3][rel=nofollow] with a plain-text label.
       *   "Button: <link>"                    -> link (its label / href)
       *   "Call for details" / "Call: label"  -> tel:##phonecode##
       * mt-3 unless a "Spacing: mt-4" line comes before it (the DOM's cost and
       * last sections); after cards / steps: .text-center.mt-5 > a.theme-btn.
       * The hero gets the link button when it has none.
       */
      buttons: {
        className: "theme-btn",
        spacing: "mt-3",
        link: { label: "Get a Free Quote", href: "/about-us/contact-us" },
        phone: { label: "Call for Service: ##phone##", href: "tel:##phonecode##" },
      },

      // Row picture: picture (no class) > source (max-width: 440px, no type) + img 690×450, lazy except the hero's.
      picture: { media: "(max-width: 440px)", width: 690, height: 450 },

      list: { ulClass: "theme-list", olClass: "theme-list" },

      // div.table-responsive > table.table.table-bordered.table-striped > thead.thead-color.
      table: { wrapperClass: "table-responsive" },

      // A "Note: …" paragraph: blockquote.highlighted-note.mt-5 > <b>Note:</b> text.
      // mt-4 and "Tips:" as in the office / restaurant DOMs (the apartment DOM had mt-5).
      note: { className: "highlighted-note mt-4", labels: ["Note", "Important", "Tips", "Tip"] },

      // Cards / steps sections: the header and the buttons after the cards.
      layouts: { header: "col-xl-11 text-center mx-auto mb-5", buttons: "text-center mt-5" },

      /*
       * "Cards:" -> .row.justify-content-center > .col-xl-4.col-md-6[.mb-…] > .service-card
       * > .service-img > picture (source webp, img 510×350 lazy) + .service-content
       * > h3.small-heading + text (the office DOM's title tag; the apartment DOM had div). Margins as in the DOM (last row mb-xl-0 / mb-md-0).
       * Card picture: a pasted "Image:" line, else images[title key], else the
       * title's SEO name (/images/{seo name}.webp: upload it under that name); the
       * fallbackImages only for a Bangla title. All listed pictures checked (HTTP 200).
       */
      cards: {
        rowClass: "row justify-content-center",
        columnClass: "col-xl-4 col-md-6",
        large: "xl",
        titleTag: "h3",
        picture: { media: "(max-width:440px)", width: 510, height: 350 },
        images: {
          "space-planning-and-furniture-layout": img("apartment-space-planning", "Apartment space planning and furniture layout"),
          "living-and-drawing-room-interior": img("living-drawing-room-interior", "Living and drawing room interior design"),
          "bedroom-interior-and-furniture": img("bedroom-interior-furniture", "Bedroom interior design and furniture"),
          "dining-area-interior-design": img("dining-area-interior-design", "Dining area interior design"),
          "kitchen-interior-and-custom-cabinets": img("kitchen-interior-custom-cabinets", "Kitchen interior and custom cabinets"),
          "built-in-storage-and-space-saving-furniture": img("built-in-storage-space-saving-furniture", "Built-in storage and space-saving furniture"),
          "ceiling-lighting-and-wall-finishing": img("apartment-ceiling-lighting-wall-finishing", "Apartment ceiling lighting and wall finishing"),
          "3d-interior-design-and-material-selection": img("3d-flat-interior-design", "3D flat interior design and material selection"),
          "custom-furniture-and-built-in-solutions": img("custom-built-in-apartment-furniture", "Custom furniture and built-in apartment solutions"),
          "interior-design-for-newly-handed-over-flats": img("new-flat-interior-design", "Interior design for newly handed-over flats"),
          "interior-renovation-for-existing-flats": img("existing-flat-interior-renovation", "Interior renovation for existing flats"),
          // The office DOM's card pictures (2026-12-02).
          "office-space-planning-and-layout-design": img("office-space-planning", "Office space planning and layout design"),
          "custom-workstation-and-office-furniture-design": img("custom-office-furniture-design", "Custom workstation and office furniture design"),
          "reception-and-waiting-area-design": img("reception-area-design", "Reception and waiting area design"),
          "executive-cabin-and-meeting-room-interior": img("executive-cabin-meeting-room", "Executive cabin and meeting room interior"),
          "office-ceiling-lighting-and-partition-work": img("office-ceiling-lighting-partition", "Office ceiling lighting and partition work"),
          "furniture-production-installation-and-final-setup": img("office-furniture-installation", "Furniture production installation and final office setup"),
        },
        // For card titles without an entry: the DOM's card pictures not yet on the page.
        fallbackImages: [
          img("apartment-space-planning", "Apartment space planning and furniture layout"),
          img("living-drawing-room-interior", "Living and drawing room interior design"),
          img("bedroom-interior-furniture", "Bedroom interior design and furniture"),
          img("dining-area-interior-design", "Dining area interior design"),
          img("kitchen-interior-custom-cabinets", "Kitchen interior and custom cabinets"),
          img("built-in-storage-space-saving-furniture", "Built-in storage and space-saving furniture"),
          img("apartment-ceiling-lighting-wall-finishing", "Apartment ceiling lighting and wall finishing"),
          img("3d-flat-interior-design", "3D flat interior design and material selection"),
          img("custom-built-in-apartment-furniture", "Custom furniture and built-in apartment solutions"),
          img("new-flat-interior-design", "Interior design for newly handed-over flats"),
          img("existing-flat-interior-renovation", "Interior renovation for existing flats"),
          img("office-space-planning", "Office space planning and layout design"),
          img("custom-office-furniture-design", "Custom workstation and office furniture design"),
          img("reception-area-design", "Reception and waiting area design"),
          img("executive-cabin-meeting-room", "Executive cabin and meeting room interior"),
          img("office-ceiling-lighting-partition", "Office ceiling lighting and partition work"),
          img("office-furniture-installation", "Furniture production installation and final office setup"),
        ],
      },

      /*
       * "Text cards:" (office DOM, "Office interior solutions for different types of workplaces")
       * -> .row.justify-content-center.mt-4 > .col-md-6[.mb-5 | .mb-5.mb-md-0] > .service-card
       * > div.small-heading + text: no picture, two a row.
       */
      textCards: { rowClass: "row justify-content-center mt-4", columnClass: "col-md-6" },

      /*
       * "Numbered steps:" (commercial DOM, "Our commercial interior design process", 2026-12-02)
       * -> header div.text-center (heading + intro) + .row.mt-5.justify-content-center
       * > .col-md-6.col-lg-4[.mb-5 | .mb-5.mb-lg-0 | .mb-5.mb-md-0] > .steps-box
       * > div.steps-number (01, 02 …) + div.small-heading + text;
       * buttons: div.text-center > a.theme-btn.mt-5. The Step Card output type.
       */
      numberedSteps: {
        // The restaurant DOM's (the newest): the col-xl-11 header and h3 titles; the
        // commercial DOM had div.text-center and div titles.
        header: "col-xl-11 text-center mx-auto mb-5",
        titleTag: "h3",
        rowClass: "row mt-5 justify-content-center",
        columnClass: "col-md-6 col-lg-4",
        large: "lg",
        buttons: "text-center",
        buttonSpacing: "mt-5",
      },

      // "Steps:" -> .row.mt-5.process-wrapper > .col-xl-4.col-md-6[.mb-…] > .process-card > .process-content
      // (the showroom and restaurant pages, 2026-12-07 / 08; the office page had .row.justify-content-center + col-lg-4).
      steps: { rowClass: "row mt-5 process-wrapper", columnClass: "col-xl-4 col-md-6", large: "xl" },

      /*
       * "CTA" (office DOM): div.cta-sec.py-50, picture left (552×318) + div.cta-heading, text,
       * a.theme-btn.btn-black.mr-3 (a "Button:" line, else this one) "or" the call link.
       * Picture: pasted / "Image:" line, else images[heading slug], else image (the DOM's; HTTP 200).
       */
      cta: {
        className: "cta-sec py-50",
        picture: { width: 552, height: 318 },
        image: img("commercial-office-seating-area-interior", "commercial Office seating area interior design"),
        images: {},
        button: { className: "theme-btn btn-black mr-3", label: "Start Your Project", href: "/about-us/contact-us" },
      },

      // FAQ: section.padding-top-bottom[style] > .container > h2 + intro + .accordion.mt-5 > .faq-box[.bn-font].
      // styleIndex: the background of the Inner Page FAQ output type (0 = bg-color, as in the DOM).
      faq: {
        accordion: "accordion mt-5",
        box: "faq-box",
        bangla: "bn-font",
        questionTag: "h3",
        question: "faq-title",
        answer: "faq-body",
        styleIndex: 0,
      },

      /*
       * Every hero / content section has an image (cards / steps sections have
       * their cards; the FAQ none): a pasted <picture> / <img> / "Image:" line,
       * else sectionImages[heading slug], else the next unused fallbackImages
       * entry. All checked on https://www.trendyfurnitureltd.com (HTTP 200) on 2026-11-19.
       */
      sectionImages: {
        // The DOM's own pictures.
        "modern-apartment-interior-design-in-dhaka-bangladesh": img("modern-apartment-interior-design-in-dhaka-bangladesh", "Modern apartment interior design in Dhaka, Bangladesh"),
        "2bhk-and-small-flat-interior-design-in-dhaka": img("2bhk-and-small-flat-interior-design-in-dhaka", "2BHK and small flat interior design in Dhaka"),
        "why-choose-for-apartment-interior-design": img("interior-planning-based-on-actual-flat-measurements", "Interior planning based on actual flat measurements"),
        // The office DOM's own pictures (2026-12-02).
        "custom-office-interior-design-in-dhaka-bangladesh": img("custom-office-interior-design-in-dhaka-bangladesh", "Custom office interior design in Dhaka, Bangladesh"),
        "custom-office-furniture-designed-for-your-office-interior": img("custom-office-furniture-designed-for-your-office-interior", "Custom office furniture designed for your office interior"),
        "small-office-interior-design-ideas": img("small-office-interior-design-ideas", "Small office interior design ideas"),
        "why-choose-for-office-interior-design-in-dhaka": img("practical-solutions-for-large-office-setups", "Practical solutions for large office setups"),
        // Added for the DOM's full-width sections (from other pages of the site, their alt text).
        "flat-and-apartment-interior-design-cost-in-dhaka": img("custom-furniture-price-in-bangladesh", "Custom furniture price in Bangladesh"), // /custom-furniture
        "custom-furniture-solutions-for-modern-flat-interior": img("custom-furniture-solutions", "Custom Furniture solutions"), // /products
        "ready-to-plan-your-apartment-interior-design": img("home-interior-design-company-custom-furniture-service", "Home interior design company with custom furniture solutions"), // /interior-design/home
      },

      // General Trendy Furniture pictures (690×450), for headings without an entry above.
      fallbackImages: [
        img("trusted-interior-design-company-in-bangladesh", "Trusted interior design company in Bangladesh"), // /interior-design
        img("functional-design-planning", "Functional design planning"), // /interior-design
        img("modern-duplex-interior-design-dhaka", "Modern duplex house interior design in Dhaka Bangladesh"), // /interior-design/home/duplex-house
        img("modern-bedroom-interior-design-dhaka", "Modern bedroom interior design in Dhaka Bangladesh"), // /interior-design/home/bedroom
        img("modern-kitchen-interior-design-dhaka", "Modern kitchen interior design in Dhaka Bangladesh"), // /interior-design/home/kitchen
        img("interior-based-furniture-products-in-bangladesh", "Interior-based furniture products in Bangladesh"), // /products
      ],
    },

    blogPage: {
      // A Bangla page's sidebar (~/abit/TrendyFurniture/blog/shoe-rack-price-bangla.html,
      // best-interior-design-company-bangla.html).
      banglaSidebar: [
        [">Searching for reliable furniture brands?<", ">ফার্নিচার ও ইন্টেরিয়র নিয়ে পরামর্শ প্রয়োজন?<"],
        [">##siteName## delivers custom furniture with premium materials and lasting craftsmanship.<", ">বিনামূল্যে পরামর্শ ও কোটেশনের জন্য ##siteName-bn##-এর সঙ্গে যোগাযোগ করুন।<"],
        [">##phone##</a>", ">##phone-bn## </a>"],
        [">Contact Us</a>", ">যোগাযোগ করুন</a>"],
        ["GOOGLE REVIEW", "গুগল রিভিউ"],
        ["##review-avg##", "##review-avg-bn##"],
        ["##review-count## Reviews", "##review-count-bn## রিভিউস"],
        [">Popular Products</a>", ">জনপ্রিয় পণ্যসমূহ</a>"],
      ],
      /*
       * a.theme-btn.mt-3[rel=nofollow] with a plain-text label (as in the DOM).
       *   "Button: <link>"                    -> link (its label / href)
       *   "Call for details" / "Call: label"  -> tel:##phonecode## (no phone button in the DOM: same markup)
       * The article gets the link button when it has none.
       */
      buttons: {
        className: "theme-btn mt-3",
        link: { label: "Get A Free Quote", href: "/about-us/contact-us" },
        phone: { label: "Call Us: ##phone##", href: "tel:##phonecode##" },
      },

      // picture.d-block.mb-5 > source (max-width: 440px) [+ webp source for a .jpg] + img 930×400; lazy except the article's.
      picture: { className: "d-block mb-5", media: "(max-width: 440px)", width: 930, height: 400 },

      // A configured / fallback picture goes after this paragraph: the article's 2nd, a section's 1st (as in the DOM).
      imageAfter: { article: 2, section: 1 },

      // ul.theme-list / ol.theme-list [.count-md-2 | .count-lg-2 | .count-xl-2] ("Columns: …" before the list).
      list: { ulClass: "theme-list", olClass: "theme-list" },

      // "Numbered:" items: span.digit-style.my-4 (1, 2, …); the first item's heading kept, later ones div.medium-heading.
      numbered: { digitClass: "digit-style my-4", headingClass: "medium-heading" },

      // FAQ <section>: h2 (no class) + intro + .accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active].
      faq: {
        accordion: "accordion",
        box: "faq-box",
        bangla: "bn-font",
        questionTag: "h3",
        question: "faq-title",
        answer: "faq-body",
      },

      /*
       * Every content section has an image (the FAQ has none):
       *   1. a pasted <picture> / <img> / "Image: slug | alt" line, where pasted;
       *   2. sectionImages – key: the heading's slug (placeholders left out), or a
       *      Bangla heading's text. A subsection's entry goes in that subsection
       *      (the DOM's brand picture in item 1); a section with an image in any
       *      of its subsections gets no other;
       *   3. the next fallbackImages entry not yet on the page.
       * 2 and 3 go after the paragraph imageAfter says. All checked on
       * https://www.trendyfurnitureltd.com (HTTP 200) on 2026-11-19 – except the
       * article's .jpg, which is missing there (404); browsers show its webp source.
       */
      sectionImages: {
        // The DOM's own pictures.
        "top-10-furniture-brands-in-bangladesh": { src: "/images/top-10-furniture-brands.jpg", srcset: "/images/top-10-furniture-brands-sm.webp", webp: "/images/top-10-furniture-brands.webp", alt: "Top 10 furniture brands in Bangladesh" },
        "trendy-furniture-ltd": img("trusted-furniture-brands", "Trusted furniture brands ##siteName##"),
        "tips-on-how-to-choose-the-best-furniture-brand-in-bangladesh": img("best-furniture-brand-choosing-tips", "Best furniture brand choosing Tips"),
        // Added for the DOM's imageless sections (from /about-us/blog/furniture-buying-guide, their alt text).
        "why-does-choosing-the-right-furniture-brand-matter": img("furniture-buying-guide-in-bangladesh", "Furniture buying guide in Bangladesh"),
        "why-trust-in-bangladesh": img("best-furniture-supplier-in-bangladesh", "Best furniture supplier in Bangladesh"),
      },

      // Blog pictures (930×400) of other posts, for headings without an entry above (each once per page, then again in turn).
      fallbackImages: [
        img("new-furniture-vs-custom-furniture-in-bangladesh", "New furniture vs custom furniture in Bangladesh"), // /about-us/blog/furniture-buying-guide
        img("online-vs-showroom-furniture", "Online vs showroom furniture"), // /about-us/blog/furniture-buying-guide
        img("solid-wood", "Solid wood"), // /about-us/blog/furniture-buying-guide
        img("common-mistakes-buying-furniture-in-bangladesh", "Common mistakes buying furniture in Bangladesh"), // /about-us/blog/furniture-buying-guide
        img("better-furniture-board", "Better furniture board in Bangladesh"), // /about-us/blog/mdf-vs-plywood-vs-particle-board
        img("modern-box-bed-designs-in-bangladesh", "Modern box bed designs in Bangladesh"), // /about-us/blog/modern-box-bed-designs
      ],

      // Sidebar (.col-md-10.col-lg-4.mt-4.mt-lg-0), verbatim from the DOM.
      // Its heading / text are this page's ("Searching for reliable furniture brands?"): change them per page here.
      sidebar: [
        "<div class=\"col-md-10 col-lg-4 mt-4 mt-lg-0\">",
        "    <div class=\"sticky-sidebar\">",
        "        <div class=\"sidebar-widget\">",
        "            <div class=\"profile-area\">",
        "                <img src=\"/images/trendyfurniture-thumb-blog.webp\" alt=\"##siteName##\" width=\"80\"",
        "                    height=\"80\" />",
        "                <div class=\"profile-content\">",
        "                    <div class=\"medium-heading\">Searching for reliable furniture brands?</div>",
        "                </div>",
        "            </div>",
        "            <p>##siteName## delivers custom furniture with premium materials and lasting craftsmanship.</p>",
        "            <a href=\"tel:##phonecode##\" rel=\"nofollow\"><img src=\"/images/theme-icon/blog-phone.svg\"",
        "                    class=\"mb-2 mr-2\" alt=\"Call for Appointment\" width=\"18\" height=\"18\" />",
        "                ##phone##",
        "            </a>",
        "            <a href=\"/about-us/contact-us\" rel=\"nofollow\">Contact Us</a>",
        "            <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/6LfUpTfm2gqrLzP47\"",
        "                class=\"d-flex sidebar-review justify-content-center\">",
        "                <img src=\"/images/theme-icon/blog-google-logo.svg\" alt=\"Google Logo\" width=\"58\"",
        "                    height=\"59\" />",
        "                <div class=\"rating ml-5\">",
        "                    <p><strong>GOOGLE REVIEW</strong></p>",
        "                    <div class=\"d-flex align-items-center\">",
        "                        <p class=\"h2 font-weight-bold mr-3\">##review-avg##</p>",
        "                        <div class=\"review-star\">",
        "                            <img src=\"/images/theme-icon/blog-review-star-small.svg\" alt=\"Review Star\"",
        "                                width=\"78\" height=\"14\" />",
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

    // A table that is really a grid of cards (every cell a title + a sentence) is drawn
    // with this site's own card markup, as if written with the card lines (core/card-tables.js).
    cardTables: ["inner-page"],

    // A section left without an image in the app (core/section-images.js) gets this line,
    // this site's no-image layout.
    // Its images are real files listed per heading: a ticked section keeps the image this site picks.
    sectionImageNames: "site",
    sectionImageOff: { "inner-page": "Full width", "blog-page": "Full width" },

    // The card designs the app offers per section ("Section layout"), each one this site's own
    // Inner Page group (its sub-headings become the cards).
    sectionLayouts: {
      "inner-page": [
        { id: "cards", label: "Service cards", open: "Cards:", close: "End cards" },
        { id: "steps", label: "Process cards", open: "Steps:", close: "End steps" },
        { id: "text-cards", label: "Text cards (no image)", open: "Text cards:", close: "End text cards" },
        { id: "numbered-steps", label: "Numbered step cards", open: "Numbered steps:", close: "End numbered steps" },
        // One section on its own (no sub-headings): the office DOM's CTA ("CTA" line).
        { id: "cta", label: "CTA", open: "CTA", single: true },
      ],
    },

    parsing: {
      "inner-page": { keepRepeatedText: true, keepImages: true },
      "service-card": { keepRepeatedText: true, keepImages: true },
      "process-card": { keepRepeatedText: true, keepImages: true },
      "common-card": { keepRepeatedText: true },
      "step-card": { keepRepeatedText: true },
      "inner-faq": { keepRepeatedText: true },
      "blog-page": { keepRepeatedText: true, keepImages: true },
      "blog-faq": { keepRepeatedText: true },
    },

    // Every heading (H1–H6) starts its own section; see "Subsections:" / "Numbered:" (blog-page.js).
    sectionGrouping: {
      "inner-page": "independent",
      "service-card": "independent",
      "process-card": "independent",
      "common-card": "independent",
      "step-card": "independent",
      "inner-faq": "independent",
      "blog-page": "independent",
      "blog-faq": "independent",
      ul: "independent",
      table: "independent",
    },

    domTemplate: {
      buttonSelector: "a.theme-btn",
      imageBasePath: "/images/",
    },

    // Undeclared components are pending (no Trendy Furniture DOM pasted for them yet).
    components: {
      "inner-page": "available",
      // Card section embedded in the Inner Page DOM (same markup).
      "service-card": "available",
      "process-card": "available",
      // The office DOM's text-only workplace cards ("Text cards:").
      "common-card": "available",
      // The commercial DOM's numbered steps ("Numbered steps:").
      "step-card": "available",
      "inner-faq": "available",
      "blog-page": "available",
      "blog-faq": "available",
      ul: "available",
      table: "available",
    },

    helpers: ["partials-blog.js", "partials-inner.js"],

    templates: {
      "inner-page": "inner-page.js",
      "service-card": "service-card.js",
      "process-card": "process-card.js",
      "common-card": "common-card.js",
      "step-card": "step-card.js",
      "inner-faq": "inner-faq.js",
      "blog-page": "blog-page.js",
      "blog-faq": "blog-faq.js",
      ul: "ul.js",
      table: "table.js",
    },
  });
})();
