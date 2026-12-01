/*
 * Website A – the original website the converter was built for.
 *
 * Settings here are values shared by several templates. The HTML itself
 * lives in templates/*.js. See docs/website-a-dom.md for the documented DOM.
 */
CLC.registry.registerSite({
  id: "website-a",
  label: "Website A",

  // v1 output: every pasted list stays its own list (adjacent lists are not
  // merged) and <ol> numbering attributes are not written.
  mergeAdjacentLists: false,
  keepListNumbering: false,
  // The demo website keeps its own image modes (Left / Right / No Image): no per-section choice.
  sectionImageChoice: false,

  // Used when a "Button:" paragraph has no link/label, and for the
  // automatic first-section button in Inner / Left / Right Image layouts.
  defaultButton: {
    label: "Book Appointment",
    href: "/about-us/contact-us",
  },

  images: {
    basePath: "/images/",
  },

  placeholders: {
    relatedWidgets: "##related-widgets##",
  },

  // Hierarchical layouts: H1 never absorbs deeper headings.
  headingGrouping: {
    standaloneLevels: [1],
  },

  // DOM Template mode: which element in a pasted template is the button.
  domTemplate: {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  },

  // Shared partials, loaded before the templates.
  helpers: ["partials.js", "partials-image-layout.js"],

  // mode id -> file in templates/. A mode missing here shows a
  // "no template registered" message instead of output.
  // Card templates (service-card, product-card, step-card, process-card)
  // are not defined yet: no existing Website A card DOM exists.
  templates: {
    "inner-page": "inner-page.js",
    "blog-page": "blog-page.js",
    "left-image": "left-image.js",
    "right-image": "right-image.js",
    "no-image": "no-image.js",
    ul: "ul.js",
    ol: "ol.js",
    table: "table.js",
    "inner-faq": "inner-faq.js",
    "blog-faq": "blog-faq.js",
  },
});
