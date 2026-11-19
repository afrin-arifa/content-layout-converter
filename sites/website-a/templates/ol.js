/*
 * Website A – OL (originally script/renderers/ol.js).
 * Standard OL output (core/list-table-renderers.js): every list becomes its
 * own <ol class="theme-list">; lines separated by a blank line, as before.
 */
CLC.registry.defineTemplate("website-a", "ol", (content) => CLC.listTableRenderers.ol(content));
