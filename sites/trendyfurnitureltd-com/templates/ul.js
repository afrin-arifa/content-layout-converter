/*
 * Trendy Furniture – UL: the shared UL renderer with the DOMs' <ul class="theme-list">
 * (the Blog Page and the Inner Page DOM write it the same way).
 */
CLC.registry.defineTemplate("trendyfurnitureltd-com", "ul", (content, { site }) =>
  CLC.listTableRenderers.ul(content, { unit: "    ", ulClass: site.innerPage.list.ulClass }),
);
