/*
 * Trendy Furniture – Table: the Inner Page DOM's table (the Blog Page DOM has none):
 * .table-responsive > table.table.table-bordered.table-striped > thead.thead-color
 * + tbody. A blank line between tables.
 */
CLC.registry.defineTemplate("trendyfurnitureltd-com", "table", (content, { site }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", site.innerPage.table.wrapperClass, { unit: "    " }).join("\n")).join("\n\n"),
);
