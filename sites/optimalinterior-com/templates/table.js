/*
 * Optimal Interior – Table: the shared table renderer with
 * <div class="table-responsive"> > <table class="table table-bordered mt-3"> > <thead>,
 * as in the supplied DOM. A blank line between tables.
 */
CLC.registry.defineTemplate("optimalinterior-com", "table", (content, { helpers: h }) =>
  content.tables.map((block) => CLC.listTableRenderers.renderTableBlock(block, "", undefined, h.LIST_TABLE_MARKUP).join("\n")).join("\n\n"),
);
