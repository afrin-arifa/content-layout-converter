/* FR Hajj Umrah – UL: the shared UL renderer; ul.theme-list is the DOM's class. */
CLC.registry.defineTemplate("frhajjumrah-com", "ul", (content, { helpers }) =>
  CLC.listTableRenderers.ul(content, helpers.inner.LIST_TABLE_MARKUP),
);
