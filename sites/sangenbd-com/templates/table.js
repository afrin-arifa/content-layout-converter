/*
 * Sangen – Table: the shared table renderer (core/list-table-renderers.js)
 * with the markup this website already writes:
 * <div class="table-responsive"> > <table class="table table-bordered">
 * > <thead> + <tbody>. A blank line between tables.
 */
CLC.registry.defineTemplate("sangenbd-com", "table", (content, { helpers: h }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", undefined, h.LIST_TABLE_MARKUP).join("\n")).join("\n\n"),
);
