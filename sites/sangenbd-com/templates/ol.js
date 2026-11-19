/*
 * Sangen – OL: the shared list renderer (core/list-table-renderers.js), one
 * plain <ol> per list (the Sangen DOM has no ordered list, so no class),
 * a blank line between lists.
 */
CLC.registry.defineTemplate("sangenbd-com", "ol", (content, { helpers: h }) =>
  content.lists.map((block) => CLC.listTableRenderers.renderListBlock(block, "", h.LIST_TABLE_MARKUP, "ol").join("\n")).join("\n\n"),
);
