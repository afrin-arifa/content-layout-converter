/*
 * Sangen – UL: the shared UL renderer (core/list-table-renderers.js) with the
 * markup this website already writes (<ul class="ul-style-dark">, 4-space
 * indent). Same rules as every website's UL output.
 */
CLC.registry.defineTemplate("sangenbd-com", "ul", (content, { helpers: h }) =>
  CLC.listTableRenderers.ul(content, h.LIST_TABLE_MARKUP),
);
