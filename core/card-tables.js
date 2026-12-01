/*
 * Card tables: a pasted table that is really a grid of cards (no markup here).
 *
 * Writers often lay cards out in a table (Google Docs, Word):
 *
 *   | [Ear diseases](/treatments/otology) Care for ear pain… | [Hearing loss](…) Assessment of… |
 *   | [Pediatric ENT](…) ENT care for children…              | [Thyroid](…) Assessment of…      |
 *
 * A data table looks different: a header row of short labels, short values
 * (prices, dates, yes / no) read along a row or down a column.
 *
 * cardsFromTable(block) says which one a TableBlock is. It is a card table when
 * it has at least two non-empty cells, no merged cells, and every non-empty
 * cell (the first row too) starts with a title – a link or bold text of at
 * most 12 words – followed by a sentence. Then it returns one card per
 * non-empty cell, in reading order:
 *
 *   { title, titleHtml, href, html }
 *     title      the title text
 *     titleHtml  the title as inline HTML (escaped text)
 *     href       the title's link ("" without one); a link to the website's own
 *                domain (options.domain) is made relative: /treatments/otology
 *     html       the rest of the cell as inline HTML
 *
 * Anything else returns null and stays a table.
 */
(function (CLC) {
  "use strict";

  const { cleanText, createInertContainer, escapeText } = CLC.utils;

  const TITLE_TAGS = new Set(["A", "B", "STRONG"]);

  /* First node with content (skips whitespace and empty elements such as "<b> </b>"). */
  function firstContent(container) {
    return [...container.childNodes].find((node) => cleanText(node.textContent || "") !== "");
  }

  function relative(href, domain) {
    if (!domain) {
      return href;
    }

    const host = domain.replace(/^www\./i, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = href.match(new RegExp(`^https?://(?:www\\.)?${host}(/[^#]*)?(#.*)?$`, "i"));

    return match ? `${match[1] || "/"}${match[2] || ""}` : href;
  }

  function cellCard(html, domain) {
    const container = createInertContainer(html);
    const first = firstContent(container);

    if (!first || first.nodeType !== 1 || !TITLE_TAGS.has(first.tagName)) {
      return null;
    }

    const title = cleanText(first.textContent);
    const link = first.tagName === "A" ? first : first.querySelector("a");

    if (!title || title.split(/\s+/).length > 12) {
      return null;
    }

    first.remove();
    container.querySelectorAll("b, strong").forEach((el) => {
      if (!cleanText(el.textContent)) {
        el.remove();
      }
    });

    const rest = container.innerHTML.replace(/^(?:\s|<br\s*\/?>|[:–—-])+/i, "").replace(/(?:\s|<br\s*\/?>)+$/i, "");

    if (cleanText(createInertContainer(rest).textContent).length < 15) {
      return null;
    }

    return {
      title,
      titleHtml: escapeText(title),
      href: link && link.getAttribute("href") ? relative(link.getAttribute("href"), domain) : "",
      html: rest,
    };
  }

  /* block: a TableBlock ({ rows, cells }); options: { domain }. Cards, or null for a data table. */
  function cardsFromTable(block, options = {}) {
    if (!block || block.type !== "table" || !block.rows || !block.rows.length) {
      return null;
    }

    if ((block.cells || []).some((row) => row.some((cell) => cell.colspan > 1 || cell.rowspan > 1))) {
      return null;
    }

    const filled = block.rows.flat().filter((html) => cleanText(createInertContainer(html).textContent) !== "");

    if (filled.length < 2) {
      return null;
    }

    const cards = filled.map((html) => cellCard(html, options.domain));

    return cards.every(Boolean) ? cards : null;
  }

  CLC.cardTables = { cardsFromTable };
})((window.CLC = window.CLC || {}));
