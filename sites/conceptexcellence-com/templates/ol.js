/*
 * Concept Excellence – OL: the shared list renderer, one <ol class="checked">
 * per list (as in the supplied DOM), a blank line between lists.
 */
CLC.registry.defineTemplate("conceptexcellence-com", "ol", (content, { helpers: h }) =>
  content.lists.map((block) => CLC.listTableRenderers.renderListBlock(block, "", h.LIST_TABLE_MARKUP, "ol").join("\n")).join("\n\n"),
);
