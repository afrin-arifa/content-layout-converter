/*
 * Barnomala – Table: the shared table renderer with the Inner Page DOM's
 * classes: .table-responsive.mb-4 > table.table.table-bordered >
 * thead.thead-color. A blank line between tables.
 */
CLC.registry.defineTemplate("barnomala-interior", "table", (content, { helpers }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", undefined, helpers.inner.LIST_TABLE_MARKUP).join("\n")).join("\n\n"),
);
