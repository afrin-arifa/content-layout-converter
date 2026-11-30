/*
 * Dr. Tariq Akhtar Khan – UL: the shared UL renderer (core/list-table-renderers.js)
 * with the Inner Page DOM's list markup, <ul class="check-item mt-4"> (2-space
 * indent). Standard UL rules: every item in one list, item N paired with
 * paragraph N as <li><b>item</b> paragraph</li>.
 */
CLC.registry.defineTemplate("drtariqakhtarkhan-com", "ul", (content, { helpers }) =>
  CLC.listTableRenderers.ul(content, { ...helpers.inner.LIST_TABLE_MARKUP, ulClass: "check-item mt-4" }),
);
