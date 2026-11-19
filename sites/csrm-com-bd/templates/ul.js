/* CSRM – UL: the shared UL renderer; its <ul class="theme-list"> is the DOM's class. */
CLC.registry.defineTemplate("csrm-com-bd", "ul", (content, { helpers: h }) =>
  CLC.listTableRenderers.ul(content, h.LIST_TABLE_MARKUP),
);
