/*
 * Assure Group – Table: the shared table renderer with the supplied table
 * markup: .table-responsive > table.table.table-bordered > thead (plain,
 * th.align-middle on the last header cell) + tbody. A blank line between tables.
 */
CLC.registry.defineTemplate("assuregroupbd-com", "table", (content, { helpers: h }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", undefined, h.LIST_TABLE_MARKUP).join("\n")).join("\n\n"),
);
