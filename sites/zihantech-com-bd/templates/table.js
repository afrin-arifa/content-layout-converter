/*
 * Zihan Tech – Table: the shared table renderer with the DOM's classes
 * (.table-responsive.mt-3 > table.table.table-bordered.data-table > thead
 * without a class + tbody). A blank line between tables.
 */
CLC.registry.defineTemplate("zihantech-com-bd", "table", (content, { site, helpers: h }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", site.blogPage.table.wrapperClass, h.blog.listMarkup(site)).join("\n")).join("\n\n"),
);
