/*
 * FR Hajj Umrah (Flight Rose Travel Service) – frhajjumrah.com.
 *
 * Built only from the supplied FR Hajj Umrah Inner Page DOM ("Shariah
 * Supervised Hajj Consultancy in Bangladesh", live at /hajj/consultancy;
 * tests/fixtures/frhajj-inner-reference.js, docs/frhajjumrah-dom.md).
 *
 * Inner Page FAQ: the FAQ <section> of that DOM, rendered by the shared FAQ
 * renderer (core/faq-renderer.js) with innerPage.faq.
 * UL / OL / Table: the shared renderers. ul.theme-list / ol.theme-list are
 * the DOM's classes; tables use the shared standard markup (no table in the DOM).
 *
 * Blog Page: the supplied Blog Page DOM ("জমজমের পানি খাওয়ার নিয়ম, দোয়া ও
 * ফজিলত", live at /about-us/blog/drinking-zamzam-water-bangla;
 * tests/fixtures/frhajj-blog-reference.js), blogPage below.
 *
 * Process Card: the supplied process section ("Expert Assistance for Hajj
 * Pre-Registration in Bangladesh", .process-sec.two;
 * tests/fixtures/frhajj-process-card-reference.js), helpers.process in partials.js.
 *
 * Left / Right / No Image, Blog Page FAQ and the other cards stay PENDING (no
 * DOM supplied for them).
 */
CLC.registry.registerSite({
  id: "frhajjumrah-com",
  label: "frhajjumrah.com",
  domain: "frhajjumrah.com",

  images: {
    basePath: "/images/",
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  innerPage: {
    // Heading classes from the DOM.
    headingClasses: {
      hero: "theme-heading",       // h1 in article.padding-top-bottom
      section: "theme-head-II",    // every content section heading
      faq: "theme-heading",        // the FAQ heading
      cta: "cta-title title-font", // the CTA (.custom-design) heading
    },

    // <picture> classes: the hero's (not lazy) and every section's (lazy).
    imageClasses: {
      hero: "mask-style-two",
      section: "mask-style-one",
    },

    /*
     * Content sections, in turn (the CTA and FAQ are not counted):
     * the section's extra class and the image side, from the DOM –
     * reviews-sec (image left), plain, design-bg yellow-bg (image right), plain.
     * An "Image left:" / "Image right:" line in a section overrides the side.
     */
    sectionStyles: [
      { className: "reviews-sec", image: "left" },
      { className: "", image: "right" },
      { className: "design-bg yellow-bg", image: "right" },
      { className: "", image: "left" },
    ],

    /*
     * a.theme-btn > span.btn-text[data-back][data-front] (rel="nofollow").
     *   "Button: <link>"                    -> link: label in aria-label, data-back, data-front
     *   "Call for details" / "Call: label"  -> phone: href tel:##phonecode##;
     *        aria-label / data-front "label ##phone##", data-back "label"
     * Content buttons get mt-3 (the DOM's), "Spacing: mt-N" before one overrides it.
     */
    buttons: {
      spacing: "mt-3",
      link: { label: "Request Free Consultation", href: "/about-us/contact-us" },
      phone: { label: "Call for Details", href: "tel:##phonecode##", number: "##phone##" },
    },

    // The CTA section (.custom-design > .cta-wrapper): its button and the
    // DOM's .call-us block, verbatim.
    cta: {
      button: { label: "Contact Us", href: "/about-us/contact-us" },
      callUs: [
        '<div class="call-us">',
        '    <div class="icon"><i class="fa fa-phone ring"></i></div>',
        '    <div class="call-us-text d-none d-sm-block">',
        "        <span>Request for Book</span>",
        '        <span class="f-number">',
        "            ##phone##</span>",
        "    </div>",
        '    <a href="tel:##phonecode##" aria-label="Call us at ##phone##" rel="nofollow"><span',
        '            class="d-none">##phone##</span></a>',
        "</div>",
      ],
    },

    // A paragraph starting "Note:" / "Important:" (any case), from the supplied note DOM:
    //   blockquote.highlighted-note > <b>Note:</b> text (links and formatting kept)
    note: { className: "highlighted-note", labels: ["Note", "Important"] },

    // FAQ accordion classes for the shared FAQ renderer, from the DOM:
    //   .accordion > .faq-box[lang="bn"] > h3.faq-title[.open] + .faq-body[.active]
    faq: {
      accordion: "accordion",
      box: "faq-box",
      bangla: "",
      banglaLang: "bn",
      questionTag: "h3",
      question: "faq-title",
      answer: "faq-body",
      open: "open",
      active: "active",
      openFirst: true,
    },

    /*
     * A hero / content section's image is, in order:
     *   1. the pasted <picture> / <img> or "Image: slug | alt" lines (all of
     *      them in the image column),
     *   2. this map – key: the section heading's slug (placeholders such as
     *      ##siteName## left out), or for a Bangla heading the heading text;
     *      a key may also be written as the heading text (matched as its slug).
     *      value: { src, srcset (mobile), alt, width, height } and optionally
     *      the site's own picture markup: className, sourceType ("" = no
     *      type), sources [{ media, srcset, type }].
     *   3. else the next fallbackImages entry (below) not yet on the page.
     * Every section therefore has an image, in the DOM's row – .col-lg-6
     * (content) + .col-lg-6 (image). No path is made up: every image is a
     * verified file on the site. No comment, no empty column or wrapper.
     *
     * Every path below is on frhajjumrah.com and was checked (HTTP 200) on
     * 2026-11-18 – tests/fixtures/frhajj-image-assets.js. The hero and
     * sections 1 / 3 use the DOM's own pictures (also listed here, so they are
     * used when the content is pasted without them).
     */
    sectionImages: {
      "shariah-supervised-hajj-consultancy-in-bangladesh": { src: "/images/hajj-consultancy-service-in-bangladesh.webp", srcset: "/images/hajj-consultancy-service-in-bangladesh-sm.webp", alt: "Hajj consultancy service in Bangladesh", width: 690, height: 583 },
      "what-is-the-hajj-consultancy-service": { src: "/images/step-by-step-ritual-guidance.webp", srcset: "/images/step-by-step-ritual-guidance-sm.webp", alt: "Step-by-step ritual guidance", width: 690, height: 583 },
      // From /services/consultation.
      "our-efficient-hajj-consultancy-services": { src: "/images/hajj-umrah-consultation-service-in-bangladesh.webp", srcset: "/images/hajj-umrah-consultation-service-in-bangladesh-sm.webp", alt: "Hajj and Umrah consultation service in Bangladesh", width: 690, height: 583 },
      "why-choose": { src: "/images/government-approved-hajj-agency-in-bangladesh.webp", srcset: "/images/government-approved-hajj-agency-in-bangladesh-sm.webp", alt: "Government-approved Hajj agency in Bangladesh", width: 690, height: 583 },
      // From /service-area/rajshahi.
      "who-should-take-the-hajj-consultancy": { src: "/images/trusted-hajj-umrah-guidance-for-new-pilgrims.webp", srcset: "/images/trusted-hajj-umrah-guidance-for-new-pilgrims-sm.webp", alt: "Trusted Hajj and Umrah guidance for new pilgrims", width: 690, height: 583 },

      // Hajj pre-registration page (/hajj/pre-registration). Its own two
      // pictures, markup as on the live page (class, sources, .jpg fallback):
      "hajj-pre-registration-2028-is-open-apply-from-bangladesh": {
        src: "/images/hajj-pre-registration-for-2028-2029-bangladesh.jpg", srcset: "/images/hajj-pre-registration-for-2028-2029-bangladesh-sm.webp",
        sources: [{ srcset: "/images/hajj-pre-registration-for-2028-2029-bangladesh.webp", type: "image/webp" }],
        alt: "Hajj Pre-registration 2028–2029 from Bangladesh", width: 690, height: 583,
      },
      "why-start-hajj-pre-registration-early": {
        src: "/images/hajj-pre-registration-early-booking.webp", srcset: "/images/hajj-pre-registration-early-booking-sm.webp", sourceType: "",
        className: "mask-style-four", alt: "Early Hajj pre registration benefits and booking advantage", width: 690, height: 583,
      },
      // From /hajj.
      "step-by-step-hajj-pre-registration-process-in-bangladesh": { src: "/images/apply-hajj-pre-registration-today-bangladesh.webp", srcset: "/images/apply-hajj-pre-registration-today-bangladesh-sm.webp", alt: "Apply for Hajj pre-registration today from Bangladesh", width: 690, height: 583 },
      // From /countries/hajj-from-uk (alt without the UK, which is not this page's topic).
      "documents-required-for-hajj-pre-registration-2028": { src: "/images/hajj-registration-documents.webp", srcset: "/images/hajj-registration-documents-sm.webp", alt: "Hajj registration documents", width: 690, height: 583 },
      // From /hajj/package/family.
      "for-children-under-18-years": { src: "/images/family-hajj-registration-documents.webp", srcset: "/images/family-hajj-registration-documents-sm.webp", alt: "Family Hajj registration documents", width: 690, height: 583 },
      // From /countries.
      "hajj-pre-registration-for-non-resident-bangladeshis-nrbs": {
        src: "/images/country-wise-hajj-and-umrah-support-for-bangladeshi-nrbs.jpg", srcset: "/images/country-wise-hajj-and-umrah-support-for-bangladeshi-nrbs-sm.webp",
        sources: [{ srcset: "/images/country-wise-hajj-and-umrah-support-for-bangladeshi-nrbs.webp", type: "image/webp" }],
        alt: "Country-wise Hajj and Umrah support for Bangladeshi NRBs", width: 690, height: 583,
      },
      // From /services/hotel-booking.
      "why-choose-flight-rose-for-hajj-pre-registration": { src: "/images/flight-rose-travel-trusted-hajj-and-umrah-agency.webp", srcset: "/images/flight-rose-travel-trusted-hajj-and-umrah-agency-sm.webp", alt: "Flight Rose Travel Service trusted Hajj and Umrah agencies", width: 690, height: 583 },
      // From /countries.
      "get-expert-assistance-for-hajj-pre-registration": { src: "/images/hajj-and-umrah-guidance.webp", srcset: "/images/hajj-and-umrah-guidance-sm.webp", alt: "Hajj and Umrah guidance", width: 690, height: 583 },
      // From /hajj-savings-scheme.
      "hajj-pre-registration-fee-in-bangladesh": { src: "/images/hajj-savings-scheme-vs-hajj-package-installment-plan.webp", srcset: "/images/hajj-savings-scheme-vs-hajj-package-installment-plan-sm.webp", alt: "Hajj savings scheme vs Hajj package installment plan", width: 690, height: 583 },
      // From /service-area/uttara.
      "for-adult-pilgrims-18-years-and-above": { src: "/images/hajj-and-umrah-visa-required-documents.webp", srcset: "/images/hajj-and-umrah-visa-required-documents-sm.webp", alt: "Documents required for Hajj and Umrah visa from Bangladesh", width: 690, height: 583 },
      // From /countries/hajj-from-uk (alt without the UK).
      "how-can-nrbs-apply-for-hajj-pre-registration": { src: "/images/hajj-2028-from-the-uk-under-the-bangladeshi-hajj-quota.webp", srcset: "/images/hajj-2028-from-the-uk-under-the-bangladeshi-hajj-quota-sm.webp", alt: "Hajj 2028 under the Bangladeshi Hajj quota", width: 690, height: 583 },
      // From /hajj/package.
      "hajj-pre-registration-vs-final-registration-in-bangladesh": { src: "/images/available-hajj-package-from-bangladesh.webp", srcset: "/images/available-hajj-package-from-bangladesh-sm.webp", alt: "Available Hajj package from Bangladesh", width: 690, height: 583 },
      // From /hajj.
      "check-your-hajj-pre-registration-status": { src: "/images/reliable-hajj-management-agency-in-dhaka.webp", srcset: "/images/reliable-hajj-management-agency-in-dhaka-sm.webp", alt: "Reliable Hajj management agency in Dhaka", width: 690, height: 583 },
    },

    /*
     * Every hero / content section has an image: a heading with no pasted
     * image and no sectionImages entry gets the next of these (general
     * frhajjumrah.com agency pictures, all verified), skipping any image
     * already on the page, so no section is ever rendered without one.
     * Add the heading to sectionImages for a topic-specific image instead.
     */
    fallbackImages: [
      { src: "/images/trusted-hajj-and-umrah-agency-bangladesh.webp", srcset: "/images/trusted-hajj-and-umrah-agency-bangladesh-sm.webp", alt: "Flight Rose Travel Service Trusted Hajj & Umrah agency in Bangladesh", width: 690, height: 583 }, // /umrah/training
      { src: "/images/leading-hajj-and-umrah-agency.webp", srcset: "/images/leading-hajj-and-umrah-agency-sm.webp", alt: "Leading Hajj and Umrah agency", width: 690, height: 583 }, // /hajj/package
      { src: "/images/organized-hajj-travel-and-accommodation-planning.webp", srcset: "/images/organized-hajj-travel-and-accommodation-planning-sm.webp", alt: "Organized Hajj travel and accommodation planning", width: 690, height: 583 }, // /hajj
      { src: "/images/guidance-for-hajj-and-umrah-from-bangladesh.webp", srcset: "/images/guidance-for-hajj-and-umrah-from-bangladesh-sm.webp", alt: "Guidance for Hajj and Umrah from Bangladesh", width: 690, height: 583 }, // /about-us
      { src: "/images/hajj-umrah-travel-support.webp", srcset: "/images/hajj-umrah-travel-support-sm.webp", alt: "Hajj and Umrah travel support across Bangladesh by Flight Rose", width: 690, height: 583 }, // /service-area
      { src: "/images/free-hajj-and-umrah-travel-consultation.webp", srcset: "/images/free-hajj-and-umrah-travel-consultation-sm.webp", alt: "Free Hajj and Umrah travel consultation", width: 690, height: 583 }, // /services
      { src: "/images/our-trusted-partnerships.webp", srcset: "/images/our-trusted-partnerships-sm.webp", alt: "Our trusted partnerships", width: 690, height: 583 }, // /about-us
      { src: "/images/hajj-umrah-services.webp", srcset: "/images/hajj-umrah-services-sm.webp", alt: "Hajj Umrah Services", width: 690, height: 583 }, // /service-area/dhaka
    ],
  },

  blogPage: {
    // Heading classes from the Blog Page DOM.
    headingClasses: {
      article: "theme-heading",     // the h1 in <article>
      section: "theme-head-II",     // the heading that opens a <section>
      subsection: "small-heading",  // deeper headings inside that <section>
      faq: "",                      // the FAQ heading (no class in the DOM)
    },

    /*
     * a.theme-btn.mt-3 > span.btn-text[data-back][data-front]:
     *   "Button: <link>"                    -> link: label in aria-label, data-back, data-front (no rel)
     *   "Call for details" / "Call: label"  -> phone: href tel:##phonecode##, rel="nofollow";
     *        aria-label "label", data-back / data-front "label: ##phone-bn##"
     * The article gets the link button when none is given (as in the DOM).
     */
    buttons: {
      spacing: "mt-3",
      link: { label: "হজ প্রি-রেজিস্ট্রেশন করুন", href: "/hajj/pre-registration" },
      phone: { label: "প্যাকেজ বুক করুন", href: "tel:##phonecode##", number: "##phone-bn##" },
    },

    // A pasted <blockquote> (e.g. an Arabic verse): blockquote.highlighted-note;
    // Arabic text also gets lang="ar" (as every note in the DOM).
    // A "Note:" / "Important:" paragraph: the same blockquote, <b>Note:</b> + text.
    note: { className: "highlighted-note", arabicLang: "ar", labels: ["Note", "Important"] },

    // Shared table renderer: .table-responsive.mt-4 > table.table.table-bordered.table-striped
    // > thead.thead-color > th (bold wrappers from pasted headers are removed).
    table: { wrapperClass: "table-responsive mt-4", headerBold: false },

    // Shared FAQ renderer: .accordion.mt-5 > .faq-box > h3.faq-title[.open] + .faq-body[.active]
    // (the DOM's Bangla entries have neither bn-font nor lang).
    faq: {
      accordion: "accordion mt-5",
      box: "faq-box",
      bangla: "",
      banglaLang: "",
      questionTag: "h3",
      question: "faq-title",
      answer: "faq-body",
      open: "open",
      active: "active",
      openFirst: true,
    },

    /*
     * Every top-level section (the <article>, each <section> and the FAQ
     * <section>) has an image: picture.d-block.mb-5 770×300 (lazy except the
     * featured one). Its image is, in order:
     *   1. a pasted <picture> / <img> or an "Image: slug | alt" line (kept where it is),
     *   2. this map, placed after the section's first paragraph – key: the
     *      heading's slug, or for a Bangla heading the heading text itself
     *      (placeholders kept, as written); value: { src, srcset, alt }.
     * No made-up fallback: a section with neither gets an HTML comment naming
     * the missing key. Every path below is on frhajjumrah.com and was checked
     * (HTTP 200) on 2026-11-18 – tests/fixtures/frhajj-image-assets.js.
     */
    sectionImages: {
      // The DOM's own pictures (used when the content is pasted without them).
      "জমজমের পানি খাওয়ার নিয়ম, দোয়া ও ফজিলত": { src: "/images/zamzam-water-drinking-rules-benefits.webp", srcset: "/images/zamzam-water-drinking-rules-benefits-sm.webp", alt: "জমজমের পানি খাওয়ার নিয়ম, দোয়া ও ফজিলত" },
      "জমজমের পানি কী এবং এর ইতিহাস": { src: "/images/zamzam-water-islamic-history.webp", srcset: "/images/zamzam-water-islamic-history-sm.webp", alt: "জমজমের পানির ইতিহাস" },
      "জমজমের পানির গুরুত্ব ও ফজিলত": { src: "/images/zamzam-water-islamic-virtues.webp", srcset: "/images/zamzam-water-islamic-virtues-sm.webp", alt: "জমজমের পানির গুরুত্ব ও ফজিলত" },
      "বাংলাদেশে জমজমের পানি কীভাবে সংরক্ষণ করবেন?": { src: "/images/zamzam-water-storage-bangladesh.webp", srcset: "/images/zamzam-water-storage-bangladesh-sm.webp", alt: "বাংলাদেশে জমজমের পানি কীভাবে সংরক্ষণ করবেন?" },
      // Added: images from other frhajjumrah.com blog posts.
      // From /about-us/blog/duas-to-perform-during-umrah.
      "জমজমের পানি পান করার দোয়া": { src: "/images/best-times-to-make-dua-during-umrah.webp", srcset: "/images/best-times-to-make-dua-during-umrah-sm.webp", alt: "জমজমের পানি পান করার দোয়া" },
      // From /about-us/blog/duas-to-perform-during-umrah (the Kaaba, during Umrah).
      "হজ ও উমরাহর সময় জমজমের পানি কখন পান করবেন?": { src: "/images/dua-when-seeing-kaaba-first-time.webp", srcset: "/images/dua-when-seeing-kaaba-first-time-sm.webp", alt: "হজ ও উমরাহর সময় জমজমের পানি কখন পান করবেন?" },
      // From /about-us/blog/private-hajj-package-bangla (its own Bangla alt text).
      "##siteName-bn##: বাংলাদেশ থেকে হজ ও উমরাহ পালনে আপনার বিশ্বস্ত সহযোগী": { src: "/images/bangladesh-government-approved-hajj-agency.webp", srcset: "/images/bangladesh-government-approved-hajj-agency-sm.webp", alt: "ফ্লাইট রোজ ট্রাভেল সার্ভিস বাংলাদেশ সরকারের অনুমোদিত একটি হজ এজেন্সি" },
      // No relevant image verified on the site (reported, left out):
      //   "জমজমের পানি খাওয়ার নিয়ম ও আদব", "জমজমের পানি দাঁড়িয়ে খেতে হয়, নাকি বসে?",
      //   "জমজমের পানির উপকারিতা ও ধর্মীয় গুরুত্ব", "জমজমের পানি পান করার সময় যেসব ভুল ধারণা এড়িয়ে চলবেন",
      //   "শেষ কথা: জমজমের পানি পান করুন সঠিক নিয়মে", "জমজমের পানি খাওয়ার নিয়ম ও দোয়া সম্পর্কে সাধারণ প্রশ্ন"
    },

    // Sidebar column (.col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget), verbatim from the DOM.
    sidebar: [
      "<div class=\"col-md-10 col-lg-4\">",
      "    <div class=\"sticky-sidebar\">",
      "        <div class=\"sidebar-widget\">",
      "            <div class=\"profile-area\">",
      "                <img src=\"/images/frhajjumrah-blog-thumb.webp\" alt=\"##siteName##\" width=\"110\"",
      "                    height=\"110\" />",
      "                <div class=\"profile-content\">",
      "                    <div class=\"small-heading\">হজ ও উমরাহর প্রস্তুতি নিন</div>",
      "                </div>",
      "            </div>",
      "            <p>হজ ও উমরাহ প্যাকেজ, প্রশিক্ষণ ও ভ্রমণ প্রস্তুতি সম্পর্কে জানতে ##siteName-bn##-এর সঙ্গে",
      "                যোগাযোগ করুন।</p>",
      "            <a href=\"tel:##phonecode##\" rel=\"nofollow\">",
      "                <img src=\"/images/theme-icon/phone.svg\" class=\"mr-2\" alt=\"অ্যাপয়েন্টমেন্টের জন্য কল করুন\"",
      "                    width=\"18\" height=\"18\" />##phone-bn##",
      "            </a>",
      "            <a href=\"/about-us/contact-us\" rel=\"nofollow\">যোগাযোগ করুন</a>",
      "            <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/ZCyEBwuUg1AnqZVX9\"",
      "                class=\"d-flex sidebar-review justify-content-center\">",
      "                <img src=\"/images/theme-icon/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\" />",
      "                <div class=\"rating ml-5\">",
      "                    <p><strong>গুগল রিভিউ</strong></p>",
      "                    <div class=\"d-flex align-items-center\">",
      "                        <p class=\"h2 font-weight-bold mr-3\">##review-avg-bn##</p>",
      "                        <div class=\"review-star\">",
      "                            <img src=\"/images/theme-icon/review-star-small.svg\" alt=\"রিভিউ স্টার\" width=\"78\"",
      "                                height=\"14\" />",
      "                            <span>##review-count-bn## রিভিউস</span>",
      "                        </div>",
      "                    </div>",
      "                </div>",
      "            </a>",
      "            <a href=\"/hajj/package\">জনপ্রিয় হজ প্যাকেজসমূহ</a>",
      "        </div>",
      "    </div>",
      "</div>",
    ],
  },

  // A section left without an image in the app (core/section-images.js) gets this line.
  // Its images are real files listed per heading: a ticked section keeps the image this site picks.
  sectionImageNames: "site",
  // Its Bangla Blog Pages keep .padding-top-bottom-blog without "bn" (the supplied DOM and
  // ~/abit/Flight Rose/blog: 3 of 4 Bangla pages, the newest included).
  blogBanglaClass: false,
  sectionImageOff: { "inner-page": "Full width", "blog-page": "No image" },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    "process-card": { keepRepeatedText: true },
    // A pasted Arabic blockquote holds its text directly (no <p>).
    "blog-page": { keepRepeatedText: true, keepImages: true, keepBareBlockquotes: true },
  },

  // Every heading (H1–H6) starts its own independent section.
  sectionGrouping: {
    "inner-page": "independent",
    "inner-faq": "independent",
    "blog-page": "independent",
    "process-card": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
  },

  domTemplate: {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no FR Hajj Umrah DOM supplied).
  components: {
    "inner-page": "available",
    "inner-faq": "available",
    // The supplied Blog Page DOM.
    "blog-page": "available",
    // The supplied .process-sec section.
    "process-card": "available",
    ul: "available",
    ol: "available",
    table: "available",
  },

  helpers: ["partials.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "blog-page": "blog-page.js",
    "process-card": "process-card.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
  },
});
