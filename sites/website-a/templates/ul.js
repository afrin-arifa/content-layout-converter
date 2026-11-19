/*
 * Website A – UL (originally script/renderers/ul.js).
 * Standard UL output (core/list-table-renderers.js): all list items merged
 * into one <ul class="theme-list">; item N is paired with paragraph N as
 * <li><b>item</b> paragraph</li>.
 */
CLC.registry.defineTemplate("website-a", "ul", (content) => CLC.listTableRenderers.ul(content));
