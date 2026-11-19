/* Barnomala – OL: the shared list renderer (ol.theme-list), one <ol> per list, a blank line between lists. */
CLC.registry.defineTemplate("barnomala-interior", "ol", (content, { helpers }) =>
  content.lists.map((block) => CLC.listTableRenderers.renderListBlock(block, "", helpers.inner.LIST_TABLE_MARKUP, "ol").join("\n")).join("\n\n"),
);
