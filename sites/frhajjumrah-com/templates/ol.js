/* FR Hajj Umrah – OL: the shared list renderer, one <ol class="theme-list"> (the DOM's) per list, a blank line between lists. */
CLC.registry.defineTemplate("frhajjumrah-com", "ol", (content, { helpers }) =>
  content.lists.map((block) => CLC.listTableRenderers.renderListBlock(block, "", helpers.inner.LIST_TABLE_MARKUP, "ol").join("\n")).join("\n\n"),
);
