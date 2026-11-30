/*
 * Shared UL / OL / Table renderers – the ONE implementation every website
 * uses, both for the UL / OL / Table output types and for lists and tables
 * inside page / card / FAQ templates.
 *
 * The behaviour is the original v1 output (script/renderers/ul.js, ol.js,
 * table.js and renderTable in renderers-common.js):
 *
 *   UL    – every list item (from every list) merged into ONE <ul>; item N is
 *           paired with paragraph N as <li><b>item</b> paragraph</li>.
 *   OL    – every list becomes its own <ol>. Lines are joined with a blank
 *           line, exactly as v1 did.
 *   Table – every table becomes <div class="table-responsive"> + table; the
 *           first row is always the header row (<th>, without <b>/<strong>:
 *           header cells are bold already), later rows <td>.
 *           Empty cells are kept; colspan / rowspan are kept when present.
 *
 * `markup` (optional everywhere) only carries the classes / indent unit a
 * template ALREADY writes; omitted = the v1 defaults below. It is not a
 * per-website class mapping (that is a later task).
 * `markup.rowHeaders` (opt-in, default false): the first cell of each body
 * row is a <th> (row header), for a website whose DOM writes it that way.
 * `markup.thClass` (opt-in, default ""): class on every header-row <th>.
 * `markup.headerBold` (opt-in, default false): header-row cell content is
 * wrapped in <b> (for a DOM that writes <th><b>…</b></th>).
 * `markup.firstThClass` (opt-in, default ""): class on the first header-row
 * <th> only (for a DOM such as Dr. Siraj's <th class="align-middle">Context</th>).
 * `markup.lastThClass` (opt-in, default ""): class on the last header-row
 * <th> only (for a DOM such as Assure Group's <th class="align-middle">).
 */
(function (CLC) {
  "use strict";

  const { indentLines, unwrapBold } = CLC.utils;

  /* v1 output. */
  const DEFAULT_MARKUP = Object.freeze({
    ulClass: "theme-list",
    olClass: "theme-list",
    tableClass: "table table-bordered table-striped",
    theadClass: "thead-color",
    wrapperClass: "table-responsive",
    unit: "  ",
  });

  /* Opt-in options that are not part of the v1 output (off by default). */
  const OPTIONS = Object.freeze({ rowHeaders: false, thClass: "", headerBold: false, lastThClass: "", firstThClass: "" });

  function markupOf(markup) {
    return markup ? { ...DEFAULT_MARKUP, ...OPTIONS, ...markup } : { ...DEFAULT_MARKUP, ...OPTIONS };
  }

  function classAttr(className) {
    return className ? ` class="${className}"` : "";
  }

  /* ' colspan="2" rowspan="3"' for a normalized cell (only values > 1). */
  function cellAttributes(cell) {
    if (!cell) {
      return "";
    }

    let attrs = "";

    if (cell.colspan > 1) {
      attrs += ` colspan="${cell.colspan}"`;
    }

    if (cell.rowspan > 1) {
      attrs += ` rowspan="${cell.rowspan}"`;
    }

    return attrs;
  }

  /* <ol> numbering kept from the pasted list: ' start="3" type="a" reversed'. */
  function numberingAttributes(block, listTag) {
    const n = listTag === "ol" && block.numbering;

    if (!n) {
      return "";
    }

    return ["start", "type"].filter((name) => n[name] != null).map((name) => ` ${name}="${n[name]}"`).join("") + (n.reversed != null ? " reversed" : "");
  }

  /* One list block: <ul|ol class> + one <li> per item. `tag` overrides block.tag. */
  function renderListBlock(block, indent = "", markup, tag) {
    const m = markupOf(markup);
    const listTag = tag || block.tag;
    const className = listTag === "ol" ? m.olClass : m.ulClass;

    return [
      `${indent}<${listTag}${classAttr(className)}${numberingAttributes(block, listTag)}>`,
      ...block.items.map((li) => `${indent}${m.unit}<li>${li}</li>`),
      `${indent}</${listTag}>`,
    ];
  }

  /* <table class="table table-bordered table-striped"> – first row = <th>. */
  function renderTable(block, markup) {
    const m = markupOf(markup);
    const u = m.unit;
    const rows = block.rows;
    const cells = block.cells || [];
    const attrs = (r, c) => cellAttributes(cells[r] && cells[r][c]);
    const lines = [`<table${classAttr(m.tableClass)}>`];

    if (!rows.length) {
      lines.push("</table>");
      return lines.join("\n");
    }

    lines.push(`${u}<thead${classAttr(m.theadClass)}>`);
    lines.push(`${u}${u}<tr>`);
    rows[0].forEach((cell, c) => {
      const html = m.headerBold && String(cell).trim() ? `<b>${unwrapBold(cell)}</b>` : unwrapBold(cell);

      const className = [m.thClass, c === 0 ? m.firstThClass : "", c === rows[0].length - 1 ? m.lastThClass : ""].filter(Boolean).join(" ");

      lines.push(`${u}${u}${u}<th${classAttr(className)}${attrs(0, c)}>${html}</th>`);
    });
    lines.push(`${u}${u}</tr>`);
    lines.push(`${u}</thead>`);

    if (rows.length > 1) {
      lines.push(`${u}<tbody>`);

      rows.slice(1).forEach((row, index) => {
        lines.push(`${u}${u}<tr>`);
        row.forEach((cell, c) => {
          const tag = m.rowHeaders && c === 0 ? "th" : "td";

          lines.push(`${u}${u}${u}<${tag}${attrs(index + 1, c)}>${tag === "th" ? unwrapBold(cell) : cell}</${tag}>`);
        });
        lines.push(`${u}${u}</tr>`);
      });

      lines.push(`${u}</tbody>`);
    }

    lines.push("</table>");

    return lines.join("\n");
  }

  /* Wrapper div + table. wrapperClass overrides the markup's wrapper class. */
  function renderTableBlock(block, indent = "", wrapperClass, markup) {
    const m = markupOf(markup);

    return [
      `${indent}<div class="${wrapperClass || m.wrapperClass}">`,
      indentLines(renderTable(block, m), `${indent}${m.unit}`),
      `${indent}</div>`,
    ];
  }

  /* UL output type. */
  function ul(content, markup) {
    const m = markupOf(markup);
    const items = content.lists.flatMap((list) => list.items);
    const descriptions = content.paragraphs.map((p) => p.html);

    if (!items.length) {
      return "";
    }

    const lines = [`<ul${classAttr(m.ulClass)}>`];

    items.forEach((li, index) => {
      const description = descriptions[index];

      lines.push(description ? `${m.unit}<li><b>${li}</b> ${description}</li>` : `${m.unit}<li>${li}</li>`);
    });

    lines.push("</ul>");

    return lines.join("\n");
  }

  /* OL output type. */
  function ol(content, markup) {
    const lines = [];

    content.lists.forEach((list) => lines.push(...renderListBlock(list, "", markup, "ol")));

    return lines.join("\n\n");
  }

  /* Table output type. */
  function table(content, markup) {
    const lines = [];

    content.tables.forEach((block) => {
      lines.push(...renderTableBlock(block, "", undefined, markup));
    });

    return lines.join("\n\n");
  }

  CLC.listTableRenderers = {
    DEFAULT_MARKUP,
    cellAttributes,
    renderListBlock,
    renderTable,
    renderTableBlock,
    ul,
    ol,
    table,
  };
})((window.CLC = window.CLC || {}));
