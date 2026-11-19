/*
 * Website A partials: markup pieces shared by several Website A templates.
 * (Originally script/renderers-common.js.)
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, indentLines } = CLC.utils;

  function buttonFor(block, site) {
    const label = block.button.label || site.defaultButton.label;
    const href = block.button.href || site.defaultButton.href;

    return { label: escapeText(label), href: escapeAttr(href) };
  }

  /* <table class="table table-bordered table-striped"> – first row = <th>.
   * Shared with the Table output type (core/list-table-renderers.js). */
  const { renderTable } = CLC.listTableRenderers;

  /* A paragraph, or a theme button when it reads "Button: ..." / "Call for details". */
  function renderParagraph(block, indent, site) {
    if (block.button) {
      const { label, href } = buttonFor(block, site);

      return [`${indent}<a href="${href}" class="theme-btn mt-4" rel="nofollow">${label}</a>`];
    }

    return [`${indent}<p>${block.html}</p>`];
  }

  /* <ul|ol class="theme-list"> – shared renderer (core/list-table-renderers.js). */
  function renderList(block, indent, tag) {
    return CLC.listTableRenderers.renderListBlock(block, indent, undefined, tag);
  }

  function renderTableBlock(block, indent, wrapperClass = "table-responsive") {
    return CLC.listTableRenderers.renderTableBlock(block, indent, wrapperClass);
  }

  /* Paragraphs, lists and tables of one section (not its children). */
  function renderBlocks(blocks, indent, site, options = {}) {
    const lines = [];

    blocks.forEach((block) => {
      if (block.type === "paragraph") {
        lines.push(...renderParagraph(block, indent, site));
      }

      if (block.type === "list") {
        lines.push(...renderList(block, indent, options.listTagOverride));
      }

      if (block.type === "table") {
        lines.push(...renderTableBlock(block, indent, options.tableWrapperClass));
      }
    });

    return lines;
  }

  function renderSectionTitle(section, indent) {
    return `${indent}<${section.tag} class="theme-heading">${escapeText(section.title)}</${section.tag}>`;
  }

  /*
   * A section's own blocks followed by its nested sub-sections
   * (hierarchical layouts). Sub-section headings keep their own level and
   * the theme-heading class, and stay in the same column as the parent.
   */
  function renderSectionBody(section, indent, site, options) {
    const lines = renderBlocks(section.blocks, indent, site, options);

    section.children.forEach((child) => {
      lines.push(renderSectionTitle(child, indent));
      lines.push(...renderSectionBody(child, indent, site, options));
    });

    return lines;
  }

  /* FAQ answer markup (used by both FAQ templates). */
  function renderFaqAnswerParts(blocks, site) {
    return blocks.map((block) => {
      if (block.type === "paragraph") {
        return renderParagraph(block, "", site).join("\n");
      }

      if (block.type === "list") {
        return `
<${block.tag}>
${block.items.map((li) => `  <li>${li}</li>`).join("\n")}
</${block.tag}>`;
      }

      if (block.type === "table") {
        return '<div class="table-responsive">\n' + renderTable(block) + "\n</div>";
      }

      return "";
    });
  }

  function defaultButtonLine(site, indent) {
    const { label, href } = site.defaultButton;

    return `${indent}<a href="${escapeAttr(href)}" class="theme-btn mt-5">${escapeText(label)}</a>`;
  }

  CLC.registry.defineHelpers("website-a", {
    renderTable,
    renderParagraph,
    renderList,
    renderTableBlock,
    renderBlocks,
    renderSectionTitle,
    renderSectionBody,
    renderFaqAnswerParts,
    defaultButtonLine,
  });
})(window.CLC);
