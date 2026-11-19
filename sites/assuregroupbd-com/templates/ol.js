/*
 * Assure Group – OL: the shared list renderer, one <ol class="ul-style-dark">
 * per list (the supplied OL keeps the UL style class), a blank line between
 * lists.
 */
CLC.registry.defineTemplate("assuregroupbd-com", "ol", (content, { helpers: h }) =>
  content.lists.map((block) => CLC.listTableRenderers.renderListBlock(block, "", h.LIST_TABLE_MARKUP, "ol").join("\n")).join("\n\n"),
);
