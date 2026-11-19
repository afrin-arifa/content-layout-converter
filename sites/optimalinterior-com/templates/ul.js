/* Optimal Interior – UL: the shared UL renderer with <ul class="check-square">. */
CLC.registry.defineTemplate("optimalinterior-com", "ul", (content, { helpers: h }) =>
  CLC.listTableRenderers.ul(content, h.LIST_TABLE_MARKUP),
);
