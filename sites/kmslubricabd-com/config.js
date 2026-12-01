/*
 * KMS Lubrica (BD) Ltd – kmslubricabd.com.
 *
 * Built only from the DOMs the user pastes (docs/kms-lubrica-dom.md). So far:
 *   Blog Page + Blog Page FAQ: the Blog Page DOM pasted on 2026-11-19
 *     ("Best engine oil for cars in Bangladesh: 5W-30, 10W-40 or 20W-50?",
 *     tests/fixtures/kms-blog-reference.js); blogPage below, partials-blog.js.
 *
 *   Inner Page + Inner Page FAQ: the Inner Page DOM pasted on 2026-11-19
 *     ("Hydraulic oil supplier in Bangladesh | Best price & quality",
 *     tests/fixtures/kms-inner-reference.js); innerPage below, partials-inner.js.
 *
 *   UL: ul.theme-list (both DOMs). Table: the Blog Page DOM's table (the
 *     user's choice, 2026-11-19) – blogPage.list / blogPage.table.
 *
 * The image layouts, OL and every card stay PENDING until their DOM is pasted.
 */
(function () {
  // Picture entries: { src, srcset, alt[, width, height] } – the page's picture size (blog 950×400, inner 690×450) unless given.
  const img = (name, alt, size, ext = "webp") => ({ src: `/images/${name}.${ext}`, srcset: `/images/${name}-sm.webp`, alt, ...(size ? { width: size[0], height: size[1] } : {}) });

  CLC.registry.registerSite({
    id: "kmslubricabd-com",
    label: "kmslubricabd.com",
    domain: "kmslubricabd.com",

    images: {
      basePath: "/images/",
    },

    placeholders: {
      relatedWidgets: "##related-widgets##",
    },

    // Links in text (both DOMs): external ones target="_blank" rel="nofollow",
    // phone links and these site paths rel="nofollow", other site links as they are.
    links: { nofollowPaths: ["/about-us/contact-us"] },

    innerPage: {
      // Every heading (hero, sections, FAQ): .theme-heading; a deeper heading kept in a section (H4–H6): .small-heading.
      headingClasses: { section: "theme-heading", sub: "small-heading" },

      /*
       * Content sections in turn (the hero, the CTA and the FAQ not counted):
       * background + image side. From the DOM: bg-color / plain alternate; its
       * image sections keep their sides ("Key features…" left, "Advanced
       * benefits…" right), its imageless ones get the alternating side.
       * "Image left" / "Image right" in a section overrides its side.
       */
      sectionStyles: [
        { className: "bg-color", image: "right" },
        { className: "", image: "left" },
      ],

      /*
       * a.theme-btn.mt-4[rel=nofollow] > span.icon > img (arrow, no size – as in this DOM) + span.btn-text.
       *   "Button: <link>"                    -> link (its label / href)
       *   "Call for details" / "Call: label"  -> tel:##phonecode##
       * The hero gets the link button when it has none.
       */
      buttons: {
        className: "theme-btn",
        spacing: "mt-4",
        icon: { src: "/images/theme-icon/btn-arrow-yellow-icon.svg", alt: "Btn arrow  icon" },
        link: { label: "Get A Free Quote", href: "/about-us/contact-us" },
        phone: { label: "Call For More Info ##phone##", href: "tel:##phonecode##" },
      },

      // picture > source (max-width:440px, the -sm picture) [+ source webp for a .jpg] + img 690×450; lazy except the hero's.
      picture: { media: "(max-width:440px)", width: 690, height: 450 },

      list: { ulClass: "theme-list", olClass: "theme-list" },

      // div.table-responsive > table.table.table-bordered > thead.thead-color (this DOM: no table-striped, no mt-4).
      table: { wrapperClass: "table-responsive", tableClass: "table table-bordered" },

      // "Centered": the DOM's imageless .col-lg-11.text-center.mx-auto section ("Full width": .container only).
      layouts: { centered: "col-lg-11 text-center mx-auto" },

      // "CTA:" section, from the DOM: div.cta-heading (the heading) + its paragraphs | .cta-box.
      cta: {
        sectionClass: "cta-sec",
        textClass: "col-xl-7 col-md-6 mb-5 mb-lg-0",
        boxColumnClass: "col-xl-5 col-md-6",
        offer: ["Get Your <br>", "<span class=\"color-yellow\">Free Consultation</span>"],
        // The box's link button: a "Button: <link>" line in the CTA section, else this one.
        button: { label: "Get A Quote", href: "/about-us/contact-us", className: "theme-btn mr-3" },
        call: [
          "<a href=\"tel:##phonecode##\" class=\"cta-call-us ml-3\" rel=\"nofollow\">",
          "    <div class=\"icon ml-3\">",
          "        <img src=\"/images/theme-icon/phone-icon.svg\" alt=\"phone icon\" width=\"20\" height=\"20\"",
          "            loading=\"lazy\">",
          "    </div>",
          "    <div class=\"cta-phone\">",
          "        <span class=\"f-number\">Call us <br>",
          "            ##phone##</span>",
          "    </div>",
          "</a>",
        ],
      },

      // FAQ: section.padding-top-bottom.faq-bg > .container > header + .accordion > .faq-box[.bn-font for Bangla].
      faq: {
        sectionClass: "padding-top-bottom faq-bg",
        headerClass: "col-lg-11 text-center mx-auto mb-5",
        accordion: "accordion",
        box: "faq-box",
        bangla: "bn-font",
        questionTag: "h3",
        question: "faq-title",
        answer: "faq-body",
      },

      /*
       * Every hero / content section has an image (the CTA and the FAQ none):
       *   1. a pasted <picture> / <img> / "Image: slug | alt" line (image column);
       *   2. sectionImages – key: the heading's slug (placeholders left out), or a
       *      Bangla heading's text; { src, srcset, alt[, webp, width, height] };
       *   3. the next fallbackImages entry not yet on the page.
       * All checked on https://www.kmslubricabd.com (HTTP 200) on 2026-11-19.
       */
      sectionImages: {
        // The DOM's own pictures.
        "hydraulic-oil-supplier-in-bangladesh-best-price-and-quality": { ...img("hydraulic-oil-supplier-in-bangladesh", "Hydraulic oil supplier in Bangladesh", null, "jpg"), webp: "/images/hydraulic-oil-supplier-in-bangladesh.webp" },
        "key-features-of-our-hydraulic-oil": img("hydraulic-oil-key-features", "Hydraulic oil key features"),
        "advanced-benefits-of-our-hydraulic-oil": img("hydraulic-oil-advanced-benefits", "Hydraulic oil advanced benefits"),
        // Added for the DOM's imageless sections (from other pages of the site, their alt text).
        "what-is-hydraulic-oil": img("power-transmission-vs-engine-lubrication", "Main function: Power transmission vs. engine lubrication", [950, 400]), // /resources/blog/hydraulic-oil-vs-engine-oil
        "technical-analysis-results": img("key-physical-properties-lubricants", "Key physical properties of Lubricants"), // /lab-testing
        "hydraulic-oil-price-in-bangladesh": img("buy-hydraulic-oil-and-engine-oil-in-bangladesh", "Buy hydraulic oil and engine oil in Bangladesh", [950, 400]), // /resources/blog/hydraulic-oil-vs-engine-oil
        "why-choose-us-for-high-quality-hydraulic-oil": img("recognized-lubricant-brand-in-bangladesh", "Recognized lubricant brand in Bangladesh"), // /lubricants
      },

      // General KMS Lubrica pictures (690×450), for headings without an entry above (each once per page, then again in turn).
      fallbackImages: [
        img("high-quality-industrial-lubricants-iso-certified", "High-quality industrial lubricants ISO certified"), // /about-us
        img("industrial-lubricants-for-factories", "Industrial lubricants for factories"), // /about-us
        img("quality-control-process-kms-lubrica", "Quality control process of KMS Lubrica (BD) Ltd"), // /lab-testing
        img("cutting-edge-lubricating-oil-blending-plant", "Cutting-edge lubricating oil blending plant"), // /about-us
        img("lubricant-oil-factory-kms-lubrica-dhaka", "Lubricant oil factory and bulk production unit of KMS Lubrica in Dhaka"), // /service-area/dhaka
        img("reasonable-pricing-for-better-value", "Reasonable pricing for better value"), // /about-us
      ],
    },

    blogPage: {
      // h1 / every section heading: .theme-heading; a deeper heading inside a section (H4–H6): .small-heading.
      // The FAQ heading has no class (as in the DOM).
      headingClasses: { section: "theme-heading", sub: "small-heading", faq: "" },

      /*
       * a.theme-btn.mt-4[rel=nofollow] > span.icon > img (arrow) + span.btn-text.
       *   "Button: <link>"                    -> link (its label / href)
       *   "Call for details" / "Call: label"  -> tel:##phonecode##
       * The article gets the link button when it has none.
       */
      buttons: {
        className: "theme-btn",
        spacing: "mt-4",
        icon: { src: "/images/theme-icon/btn-arrow-yellow-icon.svg", alt: "Btn arrow  icon", width: 15, height: 12 },
        link: { label: "Find the Right Engine Oil", href: "/about-us/contact-us" },
        phone: { label: "Order Engine Oil Now: ##phone##", href: "tel:##phonecode##" },
      },

      // picture.d-block.mb-5 > source (max-width: 440px, webp) + img 950×400; lazy except the article's.
      picture: { className: "d-block mb-5", media: "(max-width: 440px)", width: 950, height: 400 },

      // ul.theme-list / ol.theme-list [.count-md-2 | .count-lg-2 | .count-xl-2]
      // ("Columns: 2" / "Columns: lg-2" / "Columns: xl-2" before the list).
      list: { ulClass: "theme-list", olClass: "theme-list" },

      // div.table-responsive.mt-4 > table.table.table-bordered.table-striped > thead.thead-color.
      table: { wrapperClass: "table-responsive mt-4" },

      // FAQ <section>: h2 (no class) + intro + .accordion.mt-5 > .faq-box[.bn-font] >
      // h3.faq-title[.open] + .faq-body[.active]. Bangla questions get bn-font, as in the DOM.
      faq: {
        accordion: "accordion mt-5",
        box: "faq-box",
        bangla: "bn-font",
        questionTag: "h3",
        question: "faq-title",
        answer: "faq-body",
      },

      /*
       * Every content section has an image (the FAQ has none), in order:
       *   1. a pasted <picture> / <img> / "Image: slug | alt" line, where pasted;
       *   2. sectionImages – key: the heading's slug (placeholders left out), or a
       *      Bangla heading's text;
       *   3. the next fallbackImages entry not yet on the page.
       * 2 and 3 go after the section's first paragraph. All checked on
       * https://www.kmslubricabd.com (HTTP 200) on 2026-11-19.
       */
      sectionImages: {
        // The DOM's own pictures.
        "best-engine-oil-for-cars-in-bangladesh-5w-30-10w-40-or-20w-50": img("best-engine-oil-for-cars-in-bangladesh", "Best engine oil for cars in Bangladesh"),
        "what-is-engine-oil-and-why-does-your-car-need-it": img("best-car-engine-oil", "Best Car Engine Oil"),
        "is-synthetic-engine-oil-worth-it-for-your-car": img("cover-long-highway-distances", "Cover long highway distances"),
        "common-mistakes-when-buying-car-engine-oil": img("car-engine-oil-buying-time-common-mistakes", "Car engine oil buying time common mistakes"),
        "why-choose-lubrica-car-engine-oil": img("leading-high-quality-car-engine-oil-supplier", "leading high-quality car engine oil supplier"),
        // Added for the DOM's imageless sections (from other pages of the site, their alt text).
        "5w-30-vs-10w-40-vs-20w-50-what-do-these-numbers-mean": img("engine-oil-viscosity-comparison", "Engine oil viscosity comparison"), // /resources/blog/10w-30-vs-10w-40-engine-oil-for-bikes
        "5w-30-engine-oil-who-should-consider-it": img("engine-oil-price-by-sae-grade", "Engine oil price by SAE grade"), // /resources/blog/engine-oil-price-bangladesh
        "10w-40-engine-oil-when-is-it-suitable": img("high-quality-lubricant-oil-reduces-friction", "High-quality lubricant Oil reduces friction", [690, 450]), // /lubricants
        "20w-50-engine-oil-is-it-suitable-for-your-car": img("key-physical-properties-lubricants", "Key physical properties of Lubricants", [690, 450]), // /lab-testing
        "what-is-the-best-car-engine-oil-in-bangladesh": img("car-engine-oil-price", "Car engine oil price in Bangladesh"), // /resources/blog/engine-oil-price-bangladesh
        "5w-30-vs-10w-40-vs-20w-50-which-one-should-you-choose": img("premium-car-engine-oil-in-bangladesh", "Premium car engine Oil in Bangladesh", [1875, 825]), // home page
        "how-to-choose-the-best-engine-oil-for-your-car": img("top-engine-oil-supplier-in-bangladesh", "Top engine oil supplier in Bangladesh", [690, 450], "jpg"), // /lubricants/engine-oil
        "how-often-should-you-change-car-engine-oil": img("leading-engine-oil-supplier", "leading engine oil supplier", [690, 450]), // /lubricants/motorcycle-engine-oil
        "buy-the-right-car-engine-oil-in-bangladesh": img("cutting-edge-lubricating-oil-blending-plant", "Cutting-edge lubricating oil blending plant", [690, 450]), // /about-us
      },

      // General KMS Lubrica pictures, for headings without an entry above (each used once per page, then again in turn).
      fallbackImages: [
        img("recognized-lubricant-brand-in-bangladesh", "Recognized lubricant brand in Bangladesh", [690, 450]), // /lubricants
        img("quality-control-process-kms-lubrica", "Quality control process of KMS Lubrica (BD) Ltd", [690, 450]), // /lab-testing
        img("high-quality-industrial-lubricants-iso-certified", "High-quality industrial lubricants ISO certified", [690, 450]), // /about-us
        img("high-quality-engine-oil-and-lubricant-company-bangladesh", "KMS Lubrica (BD) Ltd high-quality engine oil and lubricant company in Bangladesh", [690, 450]), // /lab-testing
        img("lubricant-oil-factory-kms-lubrica-dhaka", "Lubricant oil factory and bulk production unit of KMS Lubrica in Dhaka", [690, 450]), // /service-area/dhaka
        img("reasonable-pricing-for-better-value", "Reasonable pricing for better value", [690, 450]), // /about-us
      ],

      // Sidebar (.col-md-10.col-lg-4), verbatim from the DOM.
      // Its heading / text are this page's ("Choose the Right Oil"): change them per page here.
      sidebar: [
        "<div class=\"col-md-10 col-lg-4\">",
        "    <div class=\"sticky-sidebar\">",
        "        <div class=\"sidebar-widget\">",
        "            <div class=\"profile-area\">",
        "                <img src=\"/images/featured/kms-lubrica-bd-logo-thumb.webp\" alt=\"KMS Lubrica CTA image\"",
        "                    width=\"65\" height=\"63\" />",
        "                <div class=\"profile-content\">",
        "                    <div class=\"small-heading\">Choose the Right Oil</div>",
        "                </div>",
        "            </div>",
        "            <p>Find the right car engine oil for your vehicle with trusted quality and specifications.</p>",
        "            <a href=\"tel:##phonecode##\" class=\"theme-btn\" rel=\"nofollow\"><span class=\"icon\"><img",
        "                        src=\"/images/theme-icon/btn-arrow-yellow-icon.svg\" alt=\"Btn arrow  icon\" width=\"15\"",
        "                        height=\"12\" /></span><span class=\"btn-text\">##phone##</span></a>",
        "            <a href=\"/about-us/contact-us\" class=\"theme-btn\" rel=\"nofollow\">Contact Us</a>",
        "            <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/bx57TDMW2mhaivnn9\"",
        "                class=\"d-flex sidebar-review justify-content-center\">",
        "                <img src=\"/images/theme-icon/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\" />",
        "                <div class=\"rating ml-5\">",
        "                    <p><strong>GOOGLE REVIEW</strong></p>",
        "                    <div class=\"d-flex align-items-center\">",
        "                        <p class=\"h2 font-weight-bold mr-3\">##review-avg##</p>",
        "                        <div class=\"review-star\">",
        "                            <img src=\"/images/theme-icon/review-star-small.svg\" alt=\"Review Star\" width=\"78\"",
        "                                height=\"14\" />",
        "                            <span>##review-count## reviews</span>",
        "                        </div>",
        "                    </div>",
        "                </div>",
        "            </a>",
        "        </div>",
        "    </div>",
        "</div>",
      ],
    },

    // A section left without an image in the app (core/section-images.js) gets this line,
    // this site's no-image layout.
    // Its images are real files listed per heading: a ticked section keeps the image this site picks.
    sectionImageNames: "site",
    sectionImageOff: { "inner-page": "Full width", "blog-page": "Full width" },

    parsing: {
      "inner-page": { keepRepeatedText: true, keepImages: true },
      "inner-faq": { keepRepeatedText: true },
      "blog-page": { keepRepeatedText: true, keepImages: true },
      "blog-faq": { keepRepeatedText: true },
    },

    // Every heading (H1–H6) starts its own section; H4–H6 (and, after "Subsections:", every deeper heading) stay inside it.
    sectionGrouping: {
      "inner-page": "independent",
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

    // Undeclared components are pending (no KMS Lubrica DOM pasted for them yet).
    components: {
      "inner-page": "available",
      "inner-faq": "available",
      "blog-page": "available",
      "blog-faq": "available",
      ul: "available",
      table: "available",
    },

    helpers: ["partials-common.js", "partials-blog.js", "partials-inner.js"],

    templates: {
      "inner-page": "inner-page.js",
      "inner-faq": "inner-faq.js",
      "blog-page": "blog-page.js",
      "blog-faq": "blog-faq.js",
      ul: "ul.js",
      table: "table.js",
    },
  });
})();
