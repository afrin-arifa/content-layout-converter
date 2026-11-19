/*
 * CSRM – Table: the shared table renderer. Its classes are the DOM's
 * (.table-responsive > table.table.table-bordered.table-striped >
 * thead.thead-color + tbody). A blank line between tables.
 */
CLC.registry.defineTemplate("csrm-com-bd", "table", (content, { helpers: h }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", undefined, h.LIST_TABLE_MARKUP).join("\n")).join("\n\n"),
);
