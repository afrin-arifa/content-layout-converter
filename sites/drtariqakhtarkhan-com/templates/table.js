/*
 * Dr. Tariq Akhtar Khan – Table, from the table DOM pasted on 2026-11-30 (the
 * same markup as the Blog Page's tables): the shared table renderer with
 *   div.table-responsive > table.table.table-bordered
 *     > thead.bg-primary.text-white > tr > th   (first row)
 *     + tbody > tr > td
 * 2-space indent, a blank line between tables.
 */
CLC.registry.defineTemplate("drtariqakhtarkhan-com", "table", (content, { helpers }) =>
  CLC.listTableRenderers.table(content, helpers.blog.LIST_TABLE_MARKUP),
);
