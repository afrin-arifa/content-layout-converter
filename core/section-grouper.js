/*
 * Section grouping layer (mode-aware).
 *
 * The parser emits one raw section per heading. Each functionality decides
 * how those raw sections are grouped:
 *
 *  "flat"          – original behaviour. Every heading is its own section;
 *                    duplicate headings and empty sections are dropped.
 *                    Used by FAQ (each heading is a question), Blog, No Image,
 *                    lists, tables and cards.
 *
 *  "independent"   – every heading (H1–H6) is its own section, whatever its
 *                    level; content belongs to the heading above it until
 *                    the next heading of any level. Nothing is nested, and
 *                    headings are kept even when empty or repeated, so the
 *                    original heading order is preserved exactly. Chosen per
 *                    website (config `sectionGrouping`).
 *
 *  "hierarchical"  – a heading is a section root; deeper headings that follow
 *                    stay inside it (as `children`) until a heading at the same
 *                    or a shallower level starts a new root. Levels listed in
 *                    `standaloneLevels` (H1 by default) never absorb deeper
 *                    headings and are never absorbed, so "H1, H2, H2" still
 *                    produces three sections. The synthetic "Introduction"
 *                    section is also standalone.
 *
 * Pruning in hierarchical mode, mirroring the flat rules:
 *  - a duplicate heading is removed together with its own content, and its
 *    children move up to its parent;
 *  - a heading with no content and no surviving children is removed;
 *  - a heading with no content but with children is kept (it heads them).
 */
(function (CLC) {
  "use strict";

  const DEFAULT_STANDALONE_LEVELS = [1];

  function groupFlat(rawSections) {
    return rawSections
      .filter((section) => !section.isDuplicate && section.content.length > 0)
      .map((section) => ({ ...section, children: [] }));
  }

  function groupIndependent(rawSections) {
    return rawSections.map((section) => ({ ...section, isDuplicate: false, children: [] }));
  }

  function groupHierarchical(rawSections, options = {}) {
    const standaloneLevels = options.standaloneLevels || DEFAULT_STANDALONE_LEVELS;

    const isStandalone = (section) =>
      section.isIntro || standaloneLevels.includes(section.level);

    const roots = [];
    const stack = [];

    rawSections.forEach((raw) => {
      const node = { ...raw, children: [] };

      while (stack.length) {
        const top = stack[stack.length - 1];

        if (top.level >= node.level || isStandalone(top) || isStandalone(node)) {
          stack.pop();
        } else {
          break;
        }
      }

      if (stack.length) {
        stack[stack.length - 1].children.push(node);
      } else {
        roots.push(node);
      }

      stack.push(node);
    });

    return roots.flatMap(prune);
  }

  function prune(node) {
    const children = node.children.flatMap(prune);

    if (node.isDuplicate) {
      return children;
    }

    if (!node.content.length && !children.length) {
      return [];
    }

    return [{ ...node, children }];
  }

  function groupSections(rawSections, strategy = "flat", options = {}) {
    if (strategy === "hierarchical") {
      return groupHierarchical(rawSections, options);
    }

    if (strategy === "independent") {
      return groupIndependent(rawSections);
    }

    return groupFlat(rawSections);
  }

  CLC.sectionGrouper = {
    groupSections,
    groupFlat,
    groupIndependent,
    groupHierarchical,
  };
})((window.CLC = window.CLC || {}));
