/*
 * Barnomala Architects & Interior – barnomalainterior.com.
 *
 * Built only from the supplied Barnomala Blog Page DOM ("12 Types of
 * commercial interior design in Bangladesh",
 * tests/fixtures/barnomala-blog-reference.js, docs/barnomala-interior-dom.md).
 * The Blog Page FAQ, lists and tables are the ones embedded in that DOM.
 *
 * Inner Page (+ its Inner Page FAQ, Service Card, Step Card, Left / Right
 * image and "Why choose us" highlight sections): the supplied Barnomala Inner
 * Page DOM ("Home interior design services in Dhaka, Bangladesh",
 * ~/abit/Barnamala/service/residential/home-interior.html,
 * tests/fixtures/barnomala-inner-reference.js). UL / OL / Table: the shared
 * renderers with that DOM's classes (ul.theme-list; .table-responsive.mb-4 >
 * table.table.table-bordered > thead.thead-color).
 *
 * Blog Page FAQ: the FAQ <section> of the Blog Page DOM, rendered by the
 * shared FAQ renderer (core/faq-renderer.js) with blogPage.faq.
 *
 * Product / Common Card stay PENDING (no DOM supplied for them).
 */
CLC.registry.registerSite({
  id: "barnomala-interior",
  label: "barnomalainterior.com",
  domain: "barnomalainterior.com",

  images: {
    basePath: "/images/",
  },

  blogPage: {
    // A Bangla page's sidebar (~/abit/Barnamala/blog/interior-design-cost-bn.html, solar-system-bangla.html).
    banglaSidebar: [
      [">Commercial Interior Design<", ">ইন্টেরিয়র ডিজাইন নিয়ে পরামর্শ প্রয়োজন?<"],
      [">We design functional and stylish commercial spaces tailored to your business, brand identity and budget.<", ">আপনার প্রজেক্ট ও বাজেট অনুযায়ী ইন্টেরিয়র ডিজাইন সম্পর্কে পরামর্শ নিন।<"],
      ['href="tel:##phone##"', 'href="tel:##phonecode##"'],
      [">##phone##</a>", "> ##phone-bn##</a>"],
      [">Contact Us</a>", ">আমাদের সাথে যোগাযোগ করুন!</a>"],
      ["GOOGLE REVIEW", "গুগল রিভিউ"],
      ["##review-avg##", "##review-avg-bn##"],
      ["##review-count## reviews", "##review-count-bn## রিভিউস"],
      ['<a href="/commercial">Popular Service</a>', '<a href="/residential">জনপ্রিয় সেবা</a>'],
    ],
    // a.themeBtn.mt-2 (rel="nofollow") + the DOM's icon.
    //   "Button: <link>"                    -> link button (fa-message)
    //   "Call for details" / "Call: label"  -> phone button (tel:##phone##, fa-mobile-screen)
    buttons: {
      link: { label: "Discuss Your Project", href: "/about-us/contact-us", icon: "fa-regular fa-message" },
      phone: { label: "Contact Us Today: ##phone##", href: "tel:##phone##", icon: "fa-solid fa-mobile-screen", number: "##phone##" },
    },

    /*
     * Every independent section has an image. Its image is, in order:
     *   1. a pasted <picture> / <img> or an "Image: slug | alt" line (kept in place),
     *   2. this map – key: the section heading's slug (placeholders such as
     *      ##siteName## left out); value: { src, srcset (mobile), alt } –
     *      placed after the section's first paragraph.
     * There is no made-up fallback: a section with neither gets an HTML
     * comment naming the missing config key, and is reported by the tests.
     *
     * Every path below was found on barnomalainterior.com pages and checked
     * (HTTP 200) on 2026-11-17 – tests/fixtures/barnomala-image-assets.js.
     * A pasted image is kept where it is; the config is used when none is pasted.
     */
    sectionImages: {
      // The DOM's own images (used when the pasted content has none).
      "12-types-of-commercial-interior-design-in-bangladesh": { src: "/images/commercial-interior-design-types-bangladesh.webp", srcset: "/images/commercial-interior-design-types-bangladesh-sm.webp", alt: "Commercial interior design in Bangladesh" },
      "1-office-and-corporate-interior-design": { src: "/images/corporate-office-interior-design.webp", srcset: "/images/corporate-office-interior-design-sm.webp", alt: "Office interior design" },
      "3-showroom-interior-design": { src: "/images/showroom-interior-design-bamngladesh.webp", srcset: "/images/showroom-interior-design-bamngladesh-sm.webp", alt: "Showroom interior design" },
      "10-gym-and-fitness-centre-interior-design": { src: "/images/gym-and-fitness-centre-interior-design.webp", srcset: "/images/gym-and-fitness-centre-interior-design-sm.webp", alt: "Gym and fitness centre interior design" },
      "why-choose": { src: "/images/trusted-interior-design-firm-bangladesh.webp", srcset: "/images/trusted-interior-design-firm-bangladesh-sm.webp", alt: "Trusted interior design firm in Bangladesh" },
      // Sections without an image in the DOM: images found on barnomalainterior.com.
      "what-is-commercial-interior-design": { src: "/images/commercial-interior-design-service.webp", srcset: "/images/commercial-interior-design-service-sm.webp", alt: "Commercial interior design service" },
      "commercial-interior-design-types-at-a-glance": { src: "/images/commercial-interior.webp", srcset: "/images/commercial-interior.webp", alt: "Commercial interior design types" },  // no -sm file on the site: the desktop file is used for mobile too
      "12-main-types-of-commercial-spaces-and-their-interior-design-needs": { src: "/images/key-features-of-commercial-interior-design.webp", srcset: "/images/key-features-of-commercial-interior-design.webp", alt: "Key features of commercial interior design" },  // no -sm file on the site: the desktop file is used for mobile too
      "2-retail-shop-interior-design": { src: "/images/clothing-store-interior-design.webp", srcset: "/images/clothing-store-interior-design.webp", alt: "Retail shop interior design" },  // no -sm file on the site: the desktop file is used for mobile too
      "4-restaurant-and-caf-interior-design": { src: "/images/restaurant-interior.webp", srcset: "/images/restaurant-interior.webp", alt: "Restaurant and café interior design" },  // no -sm file on the site: the desktop file is used for mobile too
      "5-hotel-and-hospitality-interior-design": { src: "/images/hotel-interior.webp", srcset: "/images/hotel-interior.webp", alt: "Hotel and hospitality interior design" },  // no -sm file on the site: the desktop file is used for mobile too
      "6-healthcare-and-clinic-interior-design": { src: "/images/modern-hospital-interior-design.webp", srcset: "/images/modern-hospital-interior-design-sm.webp", alt: "Healthcare and clinic interior design" },
      "7-bank-and-financial-institution-interior-design": { src: "/images/bank-interior-design-services-in-bangladesh.webp", srcset: "/images/bank-interior-design-services-in-bangladesh-sm.webp", alt: "Bank interior design" },
      "8-educational-interior-design": { src: "/images/school-interior-design.webp", srcset: "/images/school-interior-design-sm.webp", alt: "Educational interior design" },
      "9-salon-spa-and-wellness-interior-design": { src: "/images/salon-interior-design-in-bangladesh.webp", srcset: "/images/salon-interior-design-in-bangladesh-sm.webp", alt: "Salon and spa interior design" },
      "11-entertainment-and-event-space-interior-design": { src: "/images/multipurpose-halls-design-thumb.webp", srcset: "/images/multipurpose-halls-design-thumb-sm.webp", alt: "Multipurpose hall and event space design" },
      "12-industrial-factory-office-and-mixed-use-interior-design": { src: "/images/interior-design-for-garment-factories-in-bangladesh.webp", srcset: "/images/interior-design-for-garment-factories-in-bangladesh-sm.webp", alt: "Factory office and mixed-use interior design" },
      "commercial-interior-type-vs-interior-design-style-what-is-the-difference": { src: "/images/types-interior-design-styles-og.jpg", srcset: "/images/types-interior-design-styles-og.jpg", alt: "Interior design styles" },  // no -sm file on the site: the desktop file is used for mobile too
      "what-should-you-consider-before-designing-a-commercial-space-in-bangladesh": { src: "/images/concept-development-design.webp", srcset: "/images/concept-development-design-sm.webp", alt: "Commercial interior concept development" },
      "business-operation-and-space-requirements": { src: "/images/space-planning-layout-design.webp", srcset: "/images/space-planning-layout-design-sm.webp", alt: "Space planning and layout design" },
      "available-floor-area-and-space-utilization": { src: "/images/functional-layouts-that-maximize-space.webp", srcset: "/images/functional-layouts-that-maximize-space.webp", alt: "Functional layouts that maximize space" },  // no -sm file on the site: the desktop file is used for mobile too
      "customer-and-employee-circulation": { src: "/images/customer-zones.webp", srcset: "/images/customer-zones-sm.webp", alt: "Customer zones and circulation" },
      "furniture-and-storage-requirements": { src: "/images/office-furniture-in-bangladesh.webp", srcset: "/images/office-furniture-in-bangladesh.webp", alt: "Office furniture in Bangladesh" },  // no -sm file on the site: the desktop file is used for mobile too
      "lighting-and-electrical-planning": { src: "/images/lighting-design.webp", srcset: "/images/lighting-design-sm.webp", alt: "Commercial lighting design" },
      "ventilation-and-mep-requirements": { src: "/images/mep-consultancy-firm-in-bangladesh.webp", srcset: "/images/mep-consultancy-firm-in-bangladesh-sm.webp", alt: "MEP design for commercial interiors" },
      "materials-and-maintenance": { src: "/images/material-selection.webp", srcset: "/images/material-selection-sm.webp", alt: "Material selection" },
      "branding-and-customer-experience": { src: "/images/modern-reception-areas.webp", srcset: "/images/modern-reception-areas-sm.webp", alt: "Branded reception area" },
      "safety-accessibility-and-applicable-requirements": { src: "/images/fire-safety-interior-design.webp", srcset: "/images/fire-safety-interior-design-sm.webp", alt: "Fire safety in interior design" },
      "commercial-interior-design-cost-in-bangladesh": { src: "/images/interior-design-cost-in-bangladesh.webp", srcset: "/images/interior-design-cost-in-bangladesh.webp", alt: "Commercial interior design cost in Bangladesh" },  // no -sm file on the site: the desktop file is used for mobile too
      "how-to-choose-the-right-commercial-interior-design-for-your-business": { src: "/images/comprehensive-design-solutions.webp", srcset: "/images/comprehensive-design-solutions-sm.webp", alt: "Choosing the right commercial interior design" },
      "commercial-interior-design-trends-in-bangladesh": { src: "/images/interior-design-trends-in-bangladesh.webp", srcset: "/images/interior-design-trends-in-bangladesh.webp", alt: "Commercial interior design trends in Bangladesh" },  // no -sm file on the site: the desktop file is used for mobile too
      "plan-your-commercial-interior-with-us": { src: "/images/commercial-interior-design-process.jpg", srcset: "/images/commercial-interior-design-process.jpg", alt: "Commercial interior design execution process" },  // no -sm file on the site: the desktop file is used for mobile too
      "faqs-about-commercial-interior-design": { src: "/images/commercial-interior-design-photo-2.webp", srcset: "/images/commercial-interior-design-photo-2.webp", alt: "Commercial interior design" },  // no -sm file on the site: the desktop file is used for mobile too
    },

    /*
     * FAQ accordion classes for the shared FAQ renderer (core/faq-renderer.js),
     * from the DOM's FAQ <section> – used by Blog Page and Blog Page FAQ:
     *   .accordion.mt-5 > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]
     */
    faq: {
      accordion: "accordion mt-5",
      box: "faq-box",
      bangla: "bn-font",
      questionTag: "h3",
      question: "faq-title",
      answer: "faq-body",
      open: "open",
      active: "active",
      openFirst: true,
    },
  },

  innerPage: {
    // a.themeBtn.mt-2 + icon (rel="nofollow"); "Spacing: mt-N" before a button sets its margin.
    buttons: {
      link: { label: "Contact Us", href: "/about-us/contact-us", icon: "fa-regular fa-message" },
      phone: { label: "Call for Service: ##phone##", href: "tel:##phonecode##", icon: "fa-solid fa-mobile-screen", number: "##phone##" },
      // The phone button below the "Why choose us?" boxes, verbatim from the DOM.
      highlightPhone: { className: "theme-btn", href: "tel:##phone##", icon: "fa fa-phone-square mr-2", number: "##phone##" },
      // The button after the projects: no rel, as in the DOM.
      browse: { label: "Browse All Projects", href: "/projects", icon: "fa-solid fa-circle-check", rel: false },
    },

    // The hero picture's decoration, verbatim from the DOM.
    heroDecoration: [
      '<span class="dot-shape1 position-absolute"><img src="/images/theme-dot-shape.webp" alt="Dot Shape" width="480" height="344" /></span>',
    ],

    // Section backgrounds, alternating from the first plain section (card / step / highlight /
    // project sections use their own classes but count).
    backgrounds: ["bg-light", ""],

    /*
     * A section's image (left, as in the DOM, or right) and every card / project box's:
     *   1. a pasted <picture> / <img> or an "Image: slug | alt" / "Image left: …" /
     *      "Image right: …" line, else
     *   2. this map – key: the heading's slug (placeholders left out);
     *      value: { src, srcset (mobile), alt, width, height }.
     * A "Full width" line: no image. Nothing is made up: without any of these, an
     * HTML comment names the missing key. The Home interior DOM's paths are its own;
     * the others were checked on barnomalainterior.com (HTTP 200, 2026-11-17).
     */
    sectionImages: {
      // The Home interior DOM's own images.
      "home-interior-design-services-in-dhaka-bangladesh": { src: "/images/home-interior-design-service-in-dhaka-bangladesh.jpg", srcset: "/images/home-interior-design-service-in-dhaka-bangladesh-sm.webp", alt: "Home interior design services in Dhaka, Bangladesh", width: 570, height: 688 },
      "practical-home-interior-design-solutions-for-bangladeshi-homes": { src: "/images/small-space-interior-design.webp", srcset: "/images/small-space-interior-design-sm.webp", alt: "Space planning for modern home interiors", width: 420, height: 520 },
      "home-interior-design-cost-in-dhaka-bangladesh": { src: "/images/apartment-interior-design-cost.webp", srcset: "/images/apartment-interior-design-cost-sm.webp", alt: "Home interior design cost in Dhaka", width: 420, height: 520 },
      "living-and-drawing-room-interior-design": { src: "/images/living-room-drawing-room-interior-thumb.webp", srcset: "/images/living-room-drawing-room-interior-thumb-sm.webp", alt: "Living and drawing room interior design", width: 545, height: 355 },
      "bedroom-interior-design": { src: "/images/bedroom-interior-design-thumb.webp", srcset: "/images/bedroom-interior-design-thumb-sm.webp", alt: "Bedroom interior design", width: 545, height: 355 },
      "kitchen-interior-design": { src: "/images/kitchen-interior-design-thumb.webp", srcset: "/images/kitchen-interior-design-thumb-sm.webp", alt: "Kitchen interior design", width: 545, height: 355 },
      "dining-room-interior-design": { src: "/images/dining-area-design-thumb.webp", srcset: "/images/dining-area-design-thumb-sm.webp", alt: "Dining room interior design", width: 545, height: 355 },
      "custom-furniture-and-storage-solutions": { src: "/images/custom-furniture-storage-thumb.webp", srcset: "/images/custom-furniture-storage-thumb-sm.webp", alt: "Custom furniture and storage solutions", width: 545, height: 355 },
      "home-renovation-and-complete-interior-execution": { src: "/images/home-renovation-thumb.webp", srcset: "/images/home-renovation-thumb-sm.webp", alt: "Home renovation and complete interior execution", width: 480, height: 355 },
      "modern-interior-design": { src: "/images/modern-home-interior-design-thumb.webp", srcset: "/images/modern-home-interior-design-thumb-sm.webp", alt: "Modern home interior design", width: 545, height: 355 },
      "contemporary-interior-design": { src: "/images/contemporary-home-interior-design-thumb.webp", srcset: "/images/contemporary-home-interior-design-thumb-sm.webp", alt: "Contemporary home interior design", width: 545, height: 355 },
      "minimalist-home-interior": { src: "/images/minimalist-home-interior-design-thumb.webp", srcset: "/images/minimalist-home-interior-design-thumb-sm.webp", alt: "Minimalist home interior design", width: 545, height: 355 },
      "luxury-home-interior": { src: "/images/luxury-home-interior-design-thumb.webp", srcset: "/images/luxury-home-interior-design-thumb-sm.webp", alt: "Luxury home interior design", width: 545, height: 355 },
      "classic-and-modern-classic-interior": { src: "/images/classic-modern-classic-home-interior-thumb.webp", srcset: "/images/classic-modern-classic-home-interior-thumb-sm.webp", alt: "Classic and modern classic home interior", width: 545, height: 355 },
      "customized-interior-design": { src: "/images/customized-home-interior-design-thumb.webp", srcset: "/images/customized-home-interior-design-thumb-sm.webp", alt: "Customized home interior design", width: 545, height: 355 },
      // The earlier Office interior DOM's own images.
      "office-interior-design-service-in-bangladesh": { src: "/images/office-interior-design-service-in-bangladesh.webp", srcset: "/images/office-interior-design-service-in-bangladesh-sm.webp", alt: "Office interior design service in Bangladesh", width: 570, height: 688 },
      "space-planning-and-layout": { src: "/images/space-planning-layout-design.webp", srcset: "/images/space-planning-layout-design-sm.webp", alt: "Space planning & layout", width: 480, height: 355 },
      "office-furniture-design": { src: "/images/office-furniture.webp", srcset: "/images/office-furniture-sm.webp", alt: "Office furniture design", width: 480, height: 355 },
      "lighting-and-color-design": { src: "/images/lighting-color-design.webp", srcset: "/images/lighting-color-design-sm.webp", alt: "Lighting and color design", width: 480, height: 355 },
      "branding-integration": { src: "/images/branding-integration.webp", srcset: "/images/branding-integration-sm.webp", alt: "Branding integration", width: 480, height: 355 },
      "greenery-and-wall-decor": { src: "/images/greenery-wall-decor.webp", srcset: "/images/greenery-wall-decor-sm.webp", alt: "Greenery & wall decor", width: 480, height: 355 },
      "glass-partition-and-meeting-zones": { src: "/images/glass-partition-meeting.webp", srcset: "/images/glass-partition-meeting-sm.webp", alt: "Glass partition & meeting zones", width: 480, height: 355 },
      // Sections without an image in the DOM: existing images found on barnomalainterior.com (real sizes).
      "why-does-modern-office-design-really-matter": { src: "/images/latest-office-interior-design-ideas.webp", srcset: "/images/latest-office-interior-design-ideas-sm.webp", alt: "Modern office design", width: 770, height: 350 },
      "what-do-we-offer-for-designing-a-modern-office": { src: "/images/office-interior.webp", srcset: "/images/office-interior-sm.webp", alt: "Modern office interior design", width: 545, height: 356 },
      "our-office-decoration-working-process": { src: "/images/commercial-interior-design-process.jpg", srcset: "/images/commercial-interior-design-process.jpg", alt: "Office interior design working process", width: 420, height: 520 }, // no -sm file on the site
      "why-choose-for-workspace-decoration": { src: "/images/barnomala-architects-and-interior-best-features.webp", srcset: "/images/barnomala-architects-and-interior-best-features.webp", alt: "Barnomala Architects & Interior best features", width: 420, height: 520 }, // no -sm file on the site
      "let-s-design-your-dream-office-today-with": { src: "/images/latest-office-interior-design-ideas-in-bangladesh.webp", srcset: "/images/latest-office-interior-design-ideas-in-bangladesh-sm.webp", alt: "Dream office interior design in Bangladesh", width: 770, height: 350 },
      "faq-on-office-design": { src: "/images/conference-and-meeting-room-interior-design.jpg", srcset: "/images/conference-and-meeting-room-interior-design.jpg", alt: "Conference and meeting room interior design", width: 570, height: 688 }, // no -sm file on the site
    },
  },

  // App Section layout: a section left without an image is full width; a section with an
  // image keeps its configured picture (innerPage.sectionImages are real files), else gets
  // an SEO name.
  sectionImageOff: { "inner-page": "Full width" },
  sectionImageNames: "site",

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // Blog Page: repeated text is kept and pasted <picture> / <img> stay in
  // their section as image blocks.
  // A table that is really a grid of cards (every cell a title + a sentence) is drawn
  // with this site's own card markup, as if written with the card lines (core/card-tables.js).
  cardTables: ["inner-page"],

  // The card designs the app offers per section ("Section layout"), each one this site's own
  // Inner Page group (its sub-headings become the cards).
  sectionLayouts: {
    "inner-page": [
      { id: "cards", label: "Service cards", open: "Cards:", close: "End cards" },
      { id: "steps", label: "Step cards", open: "Steps:", close: "End steps" },
      { id: "highlights", label: "Highlight boxes", open: "Highlights:", close: "End highlights" },
      { id: "projects", label: "Project videos", open: "Projects:", close: "End projects" },
    ],
  },

  parsing: {
    "blog-page": { keepRepeatedText: true, keepImages: true },
    "inner-page": { keepRepeatedText: true, keepImages: true },
    "service-card": { keepRepeatedText: true, keepImages: true },
    "step-card": { keepRepeatedText: true },
    "blog-faq": { keepRepeatedText: true, keepImages: true },
  },

  // Every heading (H1–H6) starts its own independent section.
  sectionGrouping: {
    "blog-page": "independent",
    "inner-page": "independent",
    "inner-faq": "independent",
    "blog-faq": "independent",
    "service-card": "independent",
    "step-card": "independent",
    ul: "independent",
    ol: "independent",
    table: "independent",
  },

  domTemplate: {
    buttonSelector: "a.themeBtn",
    imageBasePath: "/images/",
  },

  // Undeclared components are pending (no Barnomala DOM supplied).
  components: {
    "blog-page": "available",
    // The supplied Inner Page DOM and the components in it.
    "inner-page": "available",
    "inner-faq": "available",
    // The FAQ <section> of the supplied Blog Page DOM.
    "blog-faq": "available",
    "service-card": "available",
    "step-card": "available",
    ul: "available",
    ol: "available",
    table: "available",
  },

  helpers: ["partials-blog.js", "partials-inner.js"],

  templates: {
    "blog-page": "blog-page.js",
    "inner-page": "inner-page.js",
    "inner-faq": "inner-faq.js",
    "blog-faq": "blog-faq.js",
    "service-card": "service-card.js",
    "step-card": "step-card.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
  },
});
