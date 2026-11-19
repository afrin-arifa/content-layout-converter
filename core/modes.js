/*
 * Functionality catalog.
 *
 * Every functionality (a "mode") belongs to one toolbar group. Groups are
 * independent: choosing a List mode never requires choosing a Page Mode.
 * The UI is generated from this list, so adding a new component type
 * (buttons, CTA, testimonials, ...) means adding an entry here and a
 * template file in each website that supports it.
 *
 * mode fields:
 *   id        – template key; a website registers a template under this id
 *   label     – text in the dropdown
 *   badge     – short description shown next to the toolbar
 *   grouping  – "flat" | "hierarchical" (see core/section-grouper.js)
 *   kind      – "template" (default) or "dom-template" (user-pasted template)
 */
(function (CLC) {
  "use strict";

  const GROUPS = [
    {
      id: "page",
      label: "Page Mode",
      modes: [
        { id: "inner-page", label: "Inner Page", badge: "Bootstrap layout", grouping: "hierarchical" },
        { id: "blog-page", label: "Blog Page", badge: "Semantic blog", grouping: "flat" },
        { id: "left-image", label: "Left Image", badge: "Image left", grouping: "hierarchical" },
        { id: "right-image", label: "Right Image", badge: "Image right", grouping: "hierarchical" },
        { id: "no-image", label: "No Image", badge: "No image", grouping: "flat" },
      ],
    },
    {
      id: "card",
      label: "Card",
      modes: [
        { id: "service-card", label: "Service Card", badge: "Service cards", grouping: "flat" },
        { id: "product-card", label: "Product Card", badge: "Product cards", grouping: "flat" },
        { id: "step-card", label: "Step Card", badge: "Step cards", grouping: "flat" },
        { id: "process-card", label: "Process Card", badge: "Process cards", grouping: "flat" },
        { id: "common-card", label: "Common Card", badge: "Common cards", grouping: "flat" },
      ],
    },
    {
      id: "list",
      label: "List",
      modes: [
        { id: "ul", label: "UL (Unordered List)", shortLabel: "UL", badge: "Unordered list", grouping: "flat" },
        { id: "ol", label: "OL (Ordered List)", shortLabel: "OL", badge: "Ordered list", grouping: "flat" },
      ],
    },
    {
      id: "table",
      label: "Table",
      modes: [{ id: "table", label: "Table", badge: "Semantic table", grouping: "flat" }],
    },
    {
      id: "faq",
      label: "FAQ",
      modes: [
        { id: "inner-faq", label: "Inner Page FAQ", badge: "FAQ accordion", grouping: "flat" },
        { id: "blog-faq", label: "Blog Page FAQ", badge: "Blog Page FAQ", grouping: "flat" },
      ],
    },
    {
      id: "dom-template",
      label: "DOM Template",
      modes: [
        { id: "dom-template", label: "DOM Template", badge: "DOM Template", kind: "dom-template" },
      ],
    },
  ];

  const MODES = {};

  GROUPS.forEach((group) => {
    group.modes.forEach((mode) => {
      MODES[mode.id] = { kind: "template", grouping: "flat", ...mode, group: group.id };
    });
  });

  CLC.modes = {
    groups: GROUPS,
    get(modeId) {
      return MODES[modeId] || null;
    },
    getGroup(groupId) {
      return GROUPS.find((group) => group.id === groupId) || null;
    },
    all() {
      return Object.values(MODES);
    },
  };
})((window.CLC = window.CLC || {}));
