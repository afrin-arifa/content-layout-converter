/* Assure Group – UL: the shared UL renderer with <ul class="ul-style-dark"> (the supplied list). */
CLC.registry.defineTemplate("assuregroupbd-com", "ul", (content, { helpers: h }) =>
  CLC.listTableRenderers.ul(content, h.LIST_TABLE_MARKUP),
);
