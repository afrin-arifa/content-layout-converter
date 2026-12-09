/*
 * Saif Hajj Umrah Travels – saifhajjumrahtravels.com.
 *
 * Built only from the DOMs the user pastes (docs/saif-hajj-dom.md). So far:
 *   Blog Page + Blog Page FAQ: the Blog Page DOM pasted on 2026-11-18
 *     ("How to check Hajj registration in Bangladesh: Step-by-step guide",
 *     tests/fixtures/saif-blog-reference.js).
 *
 *   Inner Page + Inner Page FAQ: the Inner Page DOM pasted on 2026-11-18
 *     ("Hajj Pre-Registration from Bangladesh", tests/fixtures/saif-inner-reference.js);
 *     innerPage below, partials-inner.js.
 *
 * The image layouts, UL / OL / Table and every card stay PENDING until their
 * DOM is pasted.
 */
CLC.registry.registerSite({
  id: "saifhajjumrahtravels-com",
  label: "saifhajjumrahtravels.com",
  domain: "saifhajjumrahtravels.com",

  images: {
    basePath: "/images/",
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  innerPage: {
    /*
     * Content sections in turn (the hero not counted; the FAQ is): background
     * + image side, from the DOM – bg-shape / plain alternate; the DOM's image
     * sections keep their sides (2 left, 6 right), its imageless ones (1, 3,
     * 4, 5) get the side that best alternates. "Image left:" / "Image right:"
     * in a section overrides its side.
     */
    sectionStyles: [
      { className: "bg-shape", image: "right" },
      { className: "", image: "left" },
      { className: "bg-shape", image: "right" },
      { className: "", image: "left" },
      { className: "bg-shape", image: "right" },
      { className: "", image: "right" },
    ],

    /*
     * a.main-btn.mt-4[rel=nofollow]: label + <i class="… ml-3"> (hero and sections alike).
     *   "Button: <link>"                    -> link (fa-solid fa-envelopes, as in the DOM)
     *   "Call for details" / "Call: label"  -> tel:##phonecode## (fa-solid fa-phone)
     */
    buttons: {
      spacing: "mt-4",
      link: { label: "Pre-Register Now!", href: "/about-us/contact-us", icon: "fa-solid fa-envelopes ml-3" },
      phone: { label: "Call Us Now ##phone##", href: "tel:##phonecode##", icon: "fa-solid fa-phone ml-3" },
    },

    // Row picture: picture (no class) > source (max-width:440px, no type) + img 690×450, lazy except the hero.
    picture: { media: "(max-width:440px)", width: 690, height: 450 },

    // "Steps:" -> ul.process-list.mt-5 > li > span (01, 02, …) + div > div (title) + text.
    processList: { className: "process-list mt-5" },

    // FAQ: .text-center.mb-5 > h2 (+ intro) + .accordion-box > .accordion#accordionExample > .card (plain, Bangla too).
    faq: { headerClass: "text-center mb-5", accordionId: "accordionExample" },

    /*
     * Every hero / content section has an image, in order:
     *   1. a pasted <picture> / <img> / "Image: slug | alt" line (image column);
     *   2. sectionImages – key: the heading's slug (placeholders left out), or a
     *      Bangla heading's text; value { src, srcset, alt, width, height };
     *   3. the next fallbackImages entry not yet on the page.
     * Empty both to get the DOM's full-width sections back for unlisted headings.
     * All checked on https://www.saifhajjumrahtravels.com (HTTP 200) on 2026-11-18.
     */
    sectionImages: {
      // The DOM's own pictures.
      "hajj-pre-registration-from-bangladesh-year": { src: "/images/hajj-pre-registration-in-bangladesh.webp", srcset: "/images/hajj-pre-registration-in-bangladesh-sm.webp", alt: "Hajj Pre-Registration in Bangladesh" },
      "who-can-apply-for-hajj-registration": { src: "/images/apply-for-hajj-registration.webp", srcset: "/images/apply-for-hajj-registration-sm.webp", alt: "Apply for Hajj registration" },
      "why-choose": { src: "/images/government-approved-hajj-agency-in-bangladesh.webp", srcset: "/images/government-approved-hajj-agency-in-bangladesh-sm.webp", alt: "Government-approved Hajj agency in Bangladesh" },
      // Added for the DOM's imageless sections (from other pages of the site).
      // From /hajj/packages.
      "why-early-pre-register-for-hajj": { src: "/images/hajj-packages-from-bangladesh.webp", srcset: "/images/hajj-packages-from-bangladesh-sm.webp", alt: "Hajj packages from Bangladesh" },
      // From /hajj.
      "required-documents-for-hajj-pre-registration-for-bangladeshi-pilgrims": { src: "/images/hajj-application-requirements-for-bangladeshi-pilgrims.webp", srcset: "/images/hajj-application-requirements-for-bangladeshi-pilgrims-sm.webp", alt: "Hajj application requirements for Bangladeshi pilgrims" },
      // From /services/visa-processing.
      "step-by-step-hajj-pre-registration-process-from-bangladesh": { src: "/images/apply-from-bangladesh.webp", srcset: "/images/apply-from-bangladesh-sm.webp", alt: "Apply from Bangladesh" },
      "common-mistakes-to-avoid": { src: "/images/common-mistakes-to-avoid.webp", srcset: "/images/common-mistakes-to-avoid-sm.webp", alt: "Common mistakes to avoid" },
    },

    // General Saif Hajj pictures, for headings without an entry above (each used once per page).
    fallbackImages: [
      { src: "/images/about-saif-hajj-umrah-travels-agency-in-bangladesh.webp", srcset: "/images/about-saif-hajj-umrah-travels-agency-in-bangladesh-sm.webp", alt: "About Saif Hajj Umrah Travels agency in Bangladesh" }, // /about-us
      { src: "/images/best-hajj-agency-in-bangladesh.webp", srcset: "/images/best-hajj-agency-in-bangladesh-sm.webp", alt: "Best Hajj agency in Bangladesh" }, // /hajj
      { src: "/images/government-approved-hajj-and-umrah-agency.webp", srcset: "/images/government-approved-hajj-and-umrah-agency-sm.webp", alt: "Government Approved Hajj and Umrah Agency" }, // /services
      { src: "/images/hajj-and-umrah-travel-services-in-bangladesh.webp", srcset: "/images/hajj-and-umrah-travel-services-in-bangladesh-sm.webp", alt: "Hajj & Umrah travel services in Bangladesh" }, // /services
      { src: "/images/right-hajj-agent.webp", srcset: "/images/right-hajj-agent-sm.webp", alt: "Right Hajj Agent" }, // /about-us
      { src: "/images/saif-hajj-umrah-travels-values.webp", srcset: "/images/saif-hajj-umrah-travels-values-sm.webp", alt: "Saif Hajj Umrah Travels values" }, // /about-us
    ],
  },

  blogPage: {
    // A Bangla page's sidebar (~/abit/Saif Hajj Umrah/blog/private-hajj-package-bangla.html,
    // umrah-importance-and-virtues-in-islam-bangla.html; their review figures are written out).
    banglaSidebar: [
      [">Check Your Hajj Registration<", ">হজ পালনের প্রস্তুতি নিচ্ছেন?<"],
      [">Check your Hajj registration status, tracking number and registration details.<", ">হজ প্যাকেজ ও বিস্তারিত জানতে আজই যোগাযোগ করুন ##siteName-bn## এর সঙ্গে।<"],
      [">##phone##</a>", "> ##phone-bn## </a>"],
      [">Contact Us</a>", ">আমাদের সাথে যোগাযোগ করুন</a>"],
      ["<strong>GOOGLE REVIEW</strong>", "<b>গুগল রিভিউ</b>"],
      ["##review-avg##", "৫.০"],
      ["##review-count## reviews", "৭+ রিভিউস"],
      [">Popular Hajj packages</a>", ">জনপ্রিয় হজ প্যাকেজসমূহ</a>"],
    ],
    /*
     * a.main-btn[.mt-N][rel=nofollow]: label + <i class="… ml-3">.
     *   "Button: <link>"                    -> link (fa-solid fa-envelope)
     *   "Call for details" / "Call: label"  -> tel:##phonecode## (fa fa-phone)
     * mt-4 in the article, mt-3 in a section / the CTA box (as in the DOM).
     * The article gets the link button when it has none.
     */
    buttons: {
      articleSpacing: "mt-4",
      spacing: "mt-3",
      link: { label: "Contact Us Today", href: "/about-us/contact-us", icon: "fa-solid fa-envelope ml-3" },
      phone: { label: "Call Us: ##phone##", href: "tel:##phonecode##", icon: "fa fa-phone ml-3" },
    },

    // picture.d-block.mb-4 > source (max-width:440px, webp) + img 903×410; lazy except the article's.
    picture: { className: "d-block mb-4", media: "(max-width:440px)", width: 903, height: 410 },

    // ul.checked / ol.checked [.count-md-2 | .count-lg-2] ("Columns: 2" / "Columns: lg-2" before the list).
    list: { ulClass: "checked", olClass: "checked" },

    // A "Note:" paragraph or a pasted <blockquote>: blockquote.highlighted-note.mt-4 > <b>Note:</b> text.
    note: { className: "highlighted-note mt-4", labels: ["Note", "Important"] },

    // "CTA:" section: .sec-cta > .box-cta > div.cta-heading + p + a.main-btn.mt-3 (call by default).
    cta: { wrapperClass: "sec-cta", boxClass: "box-cta", headingClass: "cta-heading" },

    // FAQ <section>: div.mb-5 (h2 + intro) + .accordion-box > .accordion#accordionExample
    // > .card > .card-header#faq-N > h3 > button. Every card is a plain .card – Bangla
    // questions too (the DOM's "card bn-font" is not wanted, the user's choice 2026-11-18).
    // Set banglaClass to give Bangla questions a class again.
    faq: { headerClass: "mb-5", accordionId: "accordionExample", banglaClass: "" },

    /*
     * Every content section has an image (the CTA box and the FAQ have none):
     *   1. a pasted <picture> / <img> / "Image: slug | alt" line, where pasted;
     *   2. sectionImages – key: the heading's slug (placeholders left out), or a
     *      Bangla heading's text; value { src, srcset, alt };
     *   3. defaultImages – the DOM's pictures: `article` for the article (not
     *      lazy), `section` for every other section (lazy).
     * 2 and 3 go after the section's first paragraph. All checked on
     * https://www.saifhajjumrahtravels.com (HTTP 200) on 2026-11-18.
     */
    sectionImages: {},
    defaultImages: {
      article: { src: "/images/step-by-step-hajj-registration-checking-guide-bangladesh.webp", srcset: "/images/step-by-step-hajj-registration-checking-guide-bangladesh-sm.webp", alt: "How to check Hajj registration in Bangladesh step by step guide" },
      section: { src: "/images/hajj-pre-registration-guidance.webp", srcset: "/images/hajj-pre-registration-guidance-sm.webp", alt: "Hajj pre-registration guidance by ##siteName##" },
    },

    // Sidebar (.col-md-10.col-lg-4), verbatim from the DOM.
    // Its heading / text are this page's ("Check Your Hajj Registration"): change them per page here.
    sidebar: [
      "<div class=\"col-md-10 col-lg-4\">",
      "    <div class=\"sticky-sidebar\">",
      "        <div class=\"sidebar-widget\">",
      "            <div class=\"profile-area\">",
      "                <img src=\"/images/saif-hajj-umrah-thumb-blog.webp\" alt=\"##siteName##\" width=\"100\"",
      "                    height=\"113\" />",
      "                <div class=\"profile-content\">",
      "                    <div class=\"small-heading\">Check Your Hajj Registration</div>",
      "                </div>",
      "            </div>",
      "            <p>Check your Hajj registration status, tracking number and registration details.</p>",
      "            <a href=\"tel:##phonecode##\" rel=\"nofollow\">",
      "                <img src=\"/images/icons/phone.svg\" class=\"mr-2\" alt=\"Call for Appointment\" width=\"18\"",
      "                    height=\"18\" />##phone##",
      "            </a>",
      "            <a href=\"/about-us/contact-us\" class=\"main-btn\" rel=\"nofollow\">Contact Us</a>",
      "            <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/rszTimQefBNYWRVm6\"",
      "                class=\"d-flex sidebar-review justify-content-center\">",
      "                <img src=\"/images/icons/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\" />",
      "                <div class=\"rating ml-5\">",
      "                    <p><strong>GOOGLE REVIEW</strong></p>",
      "                    <div class=\"d-flex align-items-center\">",
      "                        <p class=\"h2 font-weight-bold mr-3\">##review-avg##</p>",
      "                        <div class=\"review-star\">",
      "                            <img src=\"/images/icons/review-star-small.svg\" alt=\"Review Star\" width=\"78\"",
      "                                height=\"14\" />",
      "                            <span>##review-count## reviews</span>",
      "                        </div>",
      "                    </div>",
      "                </div>",
      "            </a>",
      "            <a href=\"/hajj/packages\">Popular Hajj packages</a>",
      "        </div>",
      "    </div>",
      "</div>",
    ],
  },

  // A section left without an image in the app (core/section-images.js): heading + text.
  // Its images are real files listed per heading: a ticked section keeps the image this site picks.
  sectionImageNames: "site",
  sectionImageOff: { "inner-page": "Full width", "blog-page": "Full width" },

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "steps", label: "Process steps", open: "Steps:", close: "End steps" },
    ],
  },

  parsing: {
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "process-card": { keepRepeatedText: true, keepImages: true },
    "inner-faq": { keepRepeatedText: true },
    // A pasted note <blockquote> holds its text directly (no <p>).
    "blog-page": { keepRepeatedText: true, keepImages: true, keepBareBlockquotes: true },
    "blog-faq": { keepRepeatedText: true },
  },

  // Every heading (H1–H6) starts its own section; see "Subsections:" (blog-page.js).
  sectionGrouping: {
    "inner-page": "independent",
    "process-card": "independent",
    "inner-faq": "independent",
    "blog-page": "independent",
    "blog-faq": "independent",
  },

  domTemplate: {
    buttonSelector: "a.main-btn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no Saif Hajj DOM pasted for them yet).
  components: {
    // The Inner Page DOM (pasted 2026-11-18) and its FAQ section.
    "inner-page": "available",
    // Card section embedded in the Inner Page DOM (same markup).
    "process-card": "available",
    "inner-faq": "available",
    "blog-page": "available",
    "blog-faq": "available",
  },

  helpers: ["partials-inner.js", "partials-blog.js"],

  templates: {
    "inner-page": "inner-page.js",
    "process-card": "process-card.js",
    "inner-faq": "inner-faq.js",
    "blog-page": "blog-page.js",
    "blog-faq": "blog-faq.js",
  },
});
