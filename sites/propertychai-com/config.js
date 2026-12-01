/*
 * Property Chai – propertychai.com.
 *
 * Built only from the DOMs the user pastes (docs/propertychai-dom.md). So far:
 *   Inner Page + Inner Page FAQ: the Inner Page DOM pasted on 2026-11-19
 *     ("3 Katha Plot for Sale in Dhaka", tests/fixtures/propertychai-inner-reference.js);
 *     innerPage below, partials-inner.js.
 *
 *   Blog Page + Blog Page FAQ: the Blog Page DOM pasted on 2026-11-19
 *     ("Why Rupganj and Kaliganj are becoming the next investment hotspots",
 *     tests/fixtures/propertychai-blog-reference.js); blogPage below, partials-blog.js.
 *
 * The image layouts, UL / OL / Table and the card output types stay PENDING
 * until their DOM is pasted.
 */
(function () {
  /*
   * Pictures are named after their heading (the user's rule, 2026-11-19):
   * "Nearby facilities of Jolshiri Palash Mezzanine" ->
   * /images/nearby-facilities-of-jolshiri-palash-mezzanine.webp (+ -sm.webp),
   * alt = the heading. The entries below are only for pictures with another
   * name (the DOMs' own): { src, srcset, alt[, webp, width, height] }.
   */
  const img = (name, alt) => ({ src: `/images/${name}.webp`, srcset: `/images/${name}-sm.webp`, alt });

  CLC.registry.registerSite({
    id: "propertychai-com",
    label: "propertychai.com",
    domain: "propertychai.com",

    images: {
      basePath: "/images/",
    },

    placeholders: {
      relatedWidgets: "##related-widgets##",
    },

    innerPage: {
      /*
       * Sections in turn (the hero not counted; the FAQ is): background + image
       * side. From the DOM: bg-green / plain alternate; its one image section
       * (plain) has the image left, so bg-green sections get it right.
       * "Image left" / "Image right" in a section overrides its side.
       */
      sectionStyles: [
        { className: "bg-green", image: "right" },
        { className: "", image: "left" },
      ],

      // Text column margins: the hero's .mb-5.mb-lg-0, a section's .mb-4.mb-lg-0 (as in the DOM).
      textMargin: { hero: "mb-5 mb-lg-0", section: "mb-4 mb-lg-0" },

      /*
       * a.theme-btn.mt-3[rel=nofollow] with a plain-text label.
       *   "Button: <link>"                    -> link (its label / href)
       *   "Call for details" / "Call: label"  -> tel:##phonecode##
       * The hero gets the link button when it has none.
       */
      buttons: {
        className: "theme-btn mt-3",
        link: { label: "Book a Site Visit", href: "/about-us/contact-us" },
        phone: { label: "Talk to Consultant: ##phone##", href: "tel:##phonecode##" },
      },

      // Row picture: picture (no class) > source (max-width: 440px, webp) + img 690×450, lazy except the hero's.
      picture: { media: "(max-width: 440px)", width: 690, height: 450 },

      list: { ulClass: "theme-list", olClass: "theme-list" },

      // div.table-responsive > table.table.table-bordered > thead.thead-color (no table-striped in this DOM).
      table: { wrapperClass: "table-responsive", tableClass: "table table-bordered" },

      // A "Note: …" paragraph: blockquote.highlighted-note.mt-4 > <b>Note:</b> text.
      note: { className: "highlighted-note mt-4", labels: ["Note", "Important"] },

      // "Locations:" + a list: .col-lg-10.mx-auto.text-center header + .apartment-list.mt-5 > .apartment-item.pr-4 (map marker + title).
      locations: {
        headerClass: "col-lg-10 mx-auto text-center",
        listClass: "apartment-list mt-5 justify-content-center",
        itemClass: "apartment-item pr-4",
        icon: "fa fa-map-marker",
      },

      /*
       * "Cards:" -> .text-center.mb-5 header + .row > .col-md-6.col-lg-4[.mb-5.mb-lg-0]
       * > .service-card > .service-img > picture (source webp, no media; img 545×300 lazy)
       * + .service-content > div.small-heading + text.
       * Card picture: a pasted "Image:" line, else images[title key], else the
       * picture named after the card title (/images/<title-slug>.webp).
       */
      cards: {
        headerClass: "text-center mb-5",
        rowClass: "row",
        columnClass: "col-md-6 col-lg-4",
        picture: { width: 545, height: 300 },
        images: {
          "5-katha-land": { src: "/images/5-katha-plot.webp", alt: "5 Katha plot for sale in Dhaka" },
          "7-5-katha-land": { src: "/images/7-5-katha-plot.webp", alt: "7.5 Katha plot for sale in Dhaka" },
          "10-katha-land": { src: "/images/10-katha-plot.webp", alt: "10 Katha plot for sale in Dhaka" },
        },
      },

      // FAQ: section > .container > .mb-5 (h2 + intro) + .accordion > .faq-box[lang="bn" for Bangla, no bn-font].
      // styleIndex: the background of the Inner Page FAQ output type (1 = plain, as in the DOM).
      faq: {
        headerClass: "mb-5",
        accordion: "accordion",
        box: "faq-box",
        bangla: "",
        banglaLang: "bn",
        questionTag: "h3",
        question: "faq-title",
        answer: "faq-body",
        styleIndex: 1,
      },

      /*
       * Every hero / content section has an image (locations / cards sections
       * have their own layout; the FAQ none): a pasted <picture> / <img> /
       * "Image:" line, else sectionImages[heading slug], else the picture named
       * after the heading (/images/<heading-slug>.webp + -sm.webp, alt = heading).
       */
      sectionImages: {
        // The DOM's own pictures (named differently from their headings).
        "3-katha-plot-for-sale-in-dhaka": img("3-katha-plot-for-sale-dhaka", "3 Katha plot for sale in Dhaka"),
        "what-changes-the-price-of-a-3-katha-plot": img("3-katha-plot-price", "3 Katha plot price in Dhaka"),
      },
    },

    blogPage: {
      /*
       * a.theme-btn.mt-3[rel=nofollow] with a plain-text label.
       *   "Button: <link>"                    -> link (its label / href)
       *   "Call for details" / "Call: label"  -> tel:##phonecode##
       * The article gets the link button when it has none.
       */
      buttons: {
        className: "theme-btn mt-3",
        link: { label: "Explore Investment Opportunities", href: "/about-us/contact-us" },
        phone: { label: "Call Us Now: ##phone##", href: "tel:##phonecode##" },
      },

      // picture.d-block.mb-4 > source (max-width: 440px, webp) [+ webp source for a .jpg] + img 770×350; lazy except the article's.
      picture: { className: "d-block mb-4", media: "(max-width: 440px)", width: 770, height: 350 },

      // A configured / heading-named picture goes after this paragraph: the article's 2nd, a section's 1st (as in the DOM).
      imageAfter: { article: 2, section: 1 },

      list: { ulClass: "theme-list", olClass: "theme-list" },

      // div.table-responsive.mb-4 > table.table.table-bordered > thead.thead-color.
      table: { wrapperClass: "table-responsive mb-4", tableClass: "table table-bordered" },

      // FAQ <section>: h2 + intro + .accordion > .faq-box[lang="bn" for Bangla, no bn-font] > h3.faq-title[.open] + .faq-body[.active].
      faq: {
        accordion: "accordion",
        box: "faq-box",
        bangla: "",
        banglaLang: "bn",
        questionTag: "h3",
        question: "faq-title",
        answer: "faq-body",
      },

      /*
       * Every content section has an image (the FAQ has none):
       *   1. a pasted <picture> / <img> / "Image: slug | alt" line, where pasted;
       *   2. sectionImages – key: the heading's slug (placeholders left out), or a
       *      Bangla heading's text;
       *   3. the picture named after the heading (/images/<heading-slug>.webp +
       *      -sm.webp, alt = heading).
       */
      sectionImages: {
        // The DOM's own pictures (named differently from their headings).
        "why-rupganj-and-kaliganj-are-becoming-the-next-investment-hotspots": { src: "/images/rupganj-kaliganj-investment.jpg", srcset: "/images/rupganj-kaliganj-investment-sm.webp", webp: "/images/rupganj-kaliganj-investment.webp", alt: "Rupganj and Kaliganj property investment", width: 770, height: 400 },
        "rupganj-vs-kaliganj-which-has-better-investment-potential": img("rupganj-kaliganj-investment-comparison", "Rupganj and Kaliganj investment comparison"),
      },

      // Sidebar (.col-md-10.col-lg-4), verbatim from the DOM.
      // Its heading / text are this page's ("Investing in Rupganj or Kaliganj?"): change them per page here.
      sidebar: [
        "<div class=\"col-md-10 col-lg-4\">",
        "    <div class=\"sticky-sidebar\">",
        "        <div class=\"sidebar-widget\">",
        "            <div class=\"profile-area\">",
        "                <img src=\"/images/propertychai-logo-thumb.webp\" alt=\"Property chai logo\" width=\"100\"",
        "                    height=\"100\" />",
        "                <div class=\"profile-content\">",
        "                    <div class=\"small-heading\">Investing in Rupganj or Kaliganj?</div>",
        "                </div>",
        "            </div>",
        "            <p>Get expert guidance to explore promising land investment opportunities.</p>",
        "            <a href=\"tel:##phonecode##\" rel=\"nofollow\"><img src=\"/images/theme-icon/phone.svg\" class=\"mr-2\"",
        "                    alt=\"Call for Appointment\" width=\"18\" height=\"18\" />",
        "                ##phone##</a>",
        "            <a href=\"/about-us/contact-us\" class=\"main-btn\" rel=\"nofollow\">Contact Us</a>",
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
      ],
    },

    parsing: {
      "inner-page": { keepRepeatedText: true, keepImages: true },
      "service-card": { keepRepeatedText: true, keepImages: true },
      "inner-faq": { keepRepeatedText: true },
      "blog-page": { keepRepeatedText: true, keepImages: true },
      "blog-faq": { keepRepeatedText: true },
    },

    // Every heading (H1–H6) starts its own section; see "Cards:" / "Subsections:" (inner-page.js).
    sectionGrouping: {
      "inner-page": "independent",
      "service-card": "independent",
      "inner-faq": "independent",
      "blog-page": "independent",
      "blog-faq": "independent",
    },

    domTemplate: {
      buttonSelector: "a.theme-btn",
      imageBasePath: "/images/",
    },

    // Undeclared components are pending (no Property Chai DOM pasted for them yet).
    components: {
      "inner-page": "available",
      // Card section embedded in the Inner Page DOM (same markup).
      "service-card": "available",
      "inner-faq": "available",
      "blog-page": "available",
      "blog-faq": "available",
    },

    helpers: ["partials-inner.js", "partials-blog.js"],

    templates: {
      "inner-page": "inner-page.js",
      "service-card": "service-card.js",
      "inner-faq": "inner-faq.js",
      "blog-page": "blog-page.js",
      "blog-faq": "blog-faq.js",
    },
  });
})();
