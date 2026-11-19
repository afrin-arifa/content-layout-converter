/*
 * CSRM – OL: the shared list renderer (ol.theme-list), one <ol> per list, a
 * blank line between lists. The CSRM DOM has no <ol>; this is the shared
 * output, kept available.
 */
CLC.registry.defineTemplate("csrm-com-bd", "ol", (content, { helpers: h }) =>
  content.lists.map((block) => CLC.listTableRenderers.renderListBlock(block, "", h.LIST_TABLE_MARKUP, "ol").join("\n")).join("\n\n"),
);
