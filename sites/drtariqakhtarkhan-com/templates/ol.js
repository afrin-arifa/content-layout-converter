/*
 * Dr. Tariq Akhtar Khan – OL: each list its own <ol class="check-item mt-4">,
 * a blank line between lists. Neither supplied DOM has an <ol>; on 2026-11-30
 * the user chose the site's list class (check-item, as the Inner Page's UL).
 */
CLC.registry.defineTemplate("drtariqakhtarkhan-com", "ol", (content, { helpers }) =>
  CLC.listTableRenderers.ol(content, { ...helpers.inner.LIST_TABLE_MARKUP, olClass: "check-item mt-4" }),
);
