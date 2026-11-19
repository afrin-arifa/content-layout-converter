/* Barnomala – UL: the shared UL renderer; its <ul class="theme-list"> is the DOM's class. */
CLC.registry.defineTemplate("barnomala-interior", "ul", (content, { helpers }) =>
  CLC.listTableRenderers.ul(content, helpers.inner.LIST_TABLE_MARKUP),
);
