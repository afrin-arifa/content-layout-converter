/*
 * FR Hajj Umrah – Table: the shared table renderer's standard markup
 * (.table-responsive > table.table.table-bordered.table-striped >
 * thead.thead-color); no FR Hajj Umrah table is in the supplied DOM. A blank
 * line between tables.
 */
CLC.registry.defineTemplate("frhajjumrah-com", "table", (content, { helpers }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", undefined, helpers.inner.LIST_TABLE_MARKUP).join("\n")).join("\n\n"),
);
