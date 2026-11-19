/* Concept Excellence – UL: the shared UL renderer with <ul class="checked"> (as in the DOM). */
CLC.registry.defineTemplate("conceptexcellence-com", "ul", (content, { helpers: h }) =>
  CLC.listTableRenderers.ul(content, h.LIST_TABLE_MARKUP),
);
