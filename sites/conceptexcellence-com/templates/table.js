/*
 * Concept Excellence – Table: the shared table renderer's standard output
 * (div.table-responsive > table.table.table-bordered.table-striped >
 * thead.thead-color + tbody), 4-space indent. No Concept Excellence table DOM
 * was supplied, so no website-specific table markup is used. A blank line
 * between tables.
 */
CLC.registry.defineTemplate("conceptexcellence-com", "table", (content, { helpers: h }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", undefined, h.LIST_TABLE_MARKUP).join("\n")).join("\n\n"),
);
