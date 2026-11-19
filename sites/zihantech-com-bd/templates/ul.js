/* Zihan Tech – UL: the shared UL renderer with the DOM's <ul class="checked">. */
CLC.registry.defineTemplate("zihantech-com-bd", "ul", (content, { site, helpers: h }) =>
  CLC.listTableRenderers.ul(content, h.blog.listMarkup(site)),
);
