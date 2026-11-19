/*
 * KMS Lubrica – Table: the Blog Page DOM's table (the user's choice, 2026-11-19):
 * .table-responsive.mt-4 > table.table.table-bordered.table-striped > thead.thead-color
 * + tbody. A blank line between tables.
 */
CLC.registry.defineTemplate("kmslubricabd-com", "table", (content, { site }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", site.blogPage.table.wrapperClass, { unit: "    " }).join("\n")).join("\n\n"),
);
